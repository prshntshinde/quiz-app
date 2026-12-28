import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";
import { createAdminSession } from "@/lib/auth/session";

const TEST_SECRET = "test-jwt-secret-abcdefghijklmnopqrstuvwxyz-123456";

function makeRequest(path: string, cookie?: string) {
  return new NextRequest(`http://localhost${path}`, {
    headers: cookie ? { cookie } : undefined,
  });
}

describe("proxy admin access control", () => {
  beforeEach(() => {
    vi.stubEnv("JWT_SECRET", TEST_SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(["/admin/dashboard", "/admin/quiz", "/admin/questions"])(
    "redirects unauthenticated requests for %s to login",
    async (path) => {
      const response = await proxy(makeRequest(path));

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost/admin/login"
      );
    }
  );

  it("rejects the forged admin_session=authenticated cookie", async () => {
    const response = await proxy(
      makeRequest("/admin/dashboard", "admin_session=authenticated")
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/admin/login"
    );
  });

  it("rejects a tampered JWT cookie", async () => {
    const token = createAdminSession("admin");
    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
    const response = await proxy(
      makeRequest("/admin/dashboard", `admin_session=${tampered}`)
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/admin/login"
    );
  });

  it("allows protected pages with a valid signed session cookie", async () => {
    const token = createAdminSession("admin");
    const response = await proxy(
      makeRequest("/admin/dashboard", `admin_session=${token}`)
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("redirects logged-in users from /admin to the dashboard", async () => {
    const token = createAdminSession("admin");
    const response = await proxy(
      makeRequest("/admin", `admin_session=${token}`)
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/admin/dashboard"
    );
  });

  it("allows /admin and /admin/login for logged-out users", async () => {
    const adminResponse = await proxy(makeRequest("/admin"));
    const loginResponse = await proxy(makeRequest("/admin/login"));

    expect(adminResponse.status).toBe(200);
    expect(loginResponse.status).toBe(200);
  });

  it("fails closed when JWT_SECRET is not configured", async () => {
    vi.stubEnv("JWT_SECRET", "");
    const response = await proxy(
      makeRequest("/admin/dashboard", "admin_session=authenticated")
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/admin/login"
    );
  });
});
