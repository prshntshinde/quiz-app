import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST, DELETE, GET } from "./route";
import { createAdminSession, verifyAdminSession } from "@/lib/auth/session";

const TEST_SECRET = "test-jwt-secret-abcdefghijklmnopqrstuvwxyz-123456";

function postRequest(body: string) {
  return new NextRequest("http://localhost/api/auth", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

function getSessionCookieHeader(token: string) {
  return new NextRequest("http://localhost/api/auth", {
    headers: { cookie: `admin_session=${token}` },
  });
}

describe("/api/auth", () => {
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
