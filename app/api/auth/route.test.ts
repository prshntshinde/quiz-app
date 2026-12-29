import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST, DELETE, GET } from "./route";
import { createAdminSession, verifyAdminSession } from "@/lib/auth/session";
import { LoginAttempt } from "@/models/loginAttempt";
import { setupTestDatabase } from "@/test/database";

const TEST_SECRET = "test-jwt-secret-abcdefghijklmnopqrstuvwxyz-123456";

function postRequest(body: string, address = "203.0.113.1") {
  return new NextRequest("http://localhost/api/auth", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": address },
    body,
  });
}

function login(password: string, address?: string) {
  return POST(postRequest(JSON.stringify({ username: "admin", password }), address));
}

function getSessionCookieHeader(token: string) {
  return new NextRequest("http://localhost/api/auth", {
    headers: { cookie: `admin_session=${token}` },
  });
}

describe("/api/auth", () => {
  setupTestDatabase();

  beforeEach(() => {
    vi.stubEnv("JWT_SECRET", TEST_SECRET);
    vi.stubEnv("ADMIN_USERNAME", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "super-secret-password");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("issues a signed session cookie for valid credentials", async () => {
    const response = await POST(
      postRequest(JSON.stringify({ username: "admin", password: "super-secret-password" }))
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ success: true });

    const setCookie = response.headers.get("set-cookie") ?? "";
    const token = /admin_session=([^;]+)/.exec(setCookie)?.[1];
    expect(token).toBeTruthy();
    expect(verifyAdminSession(token!)?.username).toBe("admin");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie.toLowerCase()).toContain("samesite=strict");
  });

  it("returns 401 for invalid credentials and sets no cookie", async () => {
    const response = await POST(
      postRequest(JSON.stringify({ username: "admin", password: "wrong" }))
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      success: false,
      message: "Invalid credentials",
    });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("returns 401 when username or password is missing", async () => {
    const response = await POST(postRequest(JSON.stringify({ username: "admin" })));

    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await POST(postRequest("not-json"));

    expect(response.status).toBe(400);
  });

  it("fails closed when admin credentials are not configured", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("ADMIN_PASSWORD", "");

    const response = await POST(
      postRequest(JSON.stringify({ username: "admin", password: "" }))
    );

    expect(response.status).toBe(500);
    expect(consoleError).toHaveBeenCalled();
  });

  it("fails closed when JWT_SECRET is not configured", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("JWT_SECRET", "");

    const response = await POST(
      postRequest(JSON.stringify({ username: "admin", password: "super-secret-password" }))
    );

    expect(response.status).toBe(500);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(consoleError).toHaveBeenCalled();
  });

  describe("login rate limit", () => {
    const PASSWORD = "super-secret-password";

    async function failLogins(count: number) {
      for (let i = 0; i < count; i++) expect((await login("wrong")).status).toBe(401);
    }

    it("blocks an address after five wrong passwords, even with the right one", async () => {
      await failLogins(5);

      const response = await login(PASSWORD);

      expect(response.status).toBe(429);
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(14 * 60);
      await expect(response.json()).resolves.toEqual({
        success: false,
        message: "Too many attempts. Try again in 15 minutes.",
      });
    });

    it("does not block other addresses", async () => {
      await failLogins(5);

      expect((await login(PASSWORD, "203.0.113.2")).status).toBe(200);
    });

    it("starts again from zero after a successful login", async () => {
      await failLogins(4);
      expect((await login(PASSWORD)).status).toBe(200);
      await failLogins(5);
    });

    it("lets only five guesses through when many arrive at once", async () => {
      const responses = await Promise.all(Array.from({ length: 20 }, () => login("wrong")));

      expect(responses.filter((response) => response.status === 401)).toHaveLength(5);
      expect(responses.filter((response) => response.status === 429)).toHaveLength(15);
    });

    it("unblocks when the wait is over, and blocked tries do not extend it", async () => {
      await failLogins(5);
      const before = await LoginAttempt.findById("203.0.113.1").lean();
      await login("wrong");
      const after = await LoginAttempt.findById("203.0.113.1").lean();
      expect(after?.expiresAt).toEqual(before?.expiresAt);

      await LoginAttempt.updateOne({ _id: "203.0.113.1" }, { expiresAt: new Date(Date.now() - 1) });
      await failLogins(1);
      expect((await login(PASSWORD)).status).toBe(200);
    });
  });

  it("clears the session cookie on DELETE", async () => {
    const response = await DELETE();

    expect(response.status).toBe(200);
    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("admin_session=");
    expect(setCookie).toContain("Max-Age=0");
  });

  it("reports authenticated status from a valid session cookie", async () => {
    const token = createAdminSession("admin");
    const response = await GET(getSessionCookieHeader(token));

    await expect(response.json()).resolves.toEqual({ authenticated: true });
  });

  it("reports unauthenticated for missing or forged cookies", async () => {
    const missing = await GET(
      new NextRequest("http://localhost/api/auth")
    );
    const forged = await GET(getSessionCookieHeader("authenticated"));

    await expect(missing.json()).resolves.toEqual({ authenticated: false });
    await expect(forged.json()).resolves.toEqual({ authenticated: false });
  });
});
