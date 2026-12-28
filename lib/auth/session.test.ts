import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import {
  createAdminSession,
  verifyAdminSession,
  getAdminSessionFromRequest,
  setAdminSessionCookie,
  clearAdminSessionCookie,
} from "./session";

const TEST_SECRET = "test-jwt-secret-abcdefghijklmnopqrstuvwxyz-123456";

function signToken(payload: Record<string, unknown>, secret = TEST_SECRET) {
  return jwt.sign(payload, secret, { algorithm: "HS256", expiresIn: "1h" });
}

describe("Admin Session Management", () => {
  beforeEach(() => {
    vi.stubEnv("JWT_SECRET", TEST_SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("creates a JWT with three segments", () => {
    const token = createAdminSession("admin");

    expect(typeof token).toBe("string");
    expect(token.split(".")).toHaveLength(3);
  });

  it("verifies a valid session token and returns its claims", () => {
    const token = createAdminSession("admin");
    const session = verifyAdminSession(token);

    expect(session).not.toBeNull();
    expect(session?.username).toBe("admin");
    expect(session?.role).toBe("admin");
    expect(session?.userId).toBe("admin-user");
    expect(typeof session?.exp).toBe("number");
  });

  it("rejects the legacy forged 'authenticated' cookie value", () => {
    expect(verifyAdminSession("authenticated")).toBeNull();
  });

  it("rejects a token signed with a different secret", () => {
    const forged = signToken(
      { userId: "admin-user", username: "admin", role: "admin" },
      "attacker-known-secret-0123456789abcdef"
    );

    expect(verifyAdminSession(forged)).toBeNull();
  });

  it("rejects an expired token", () => {
    const expired = jwt.sign(
      { userId: "admin-user", username: "admin", role: "admin" },
      TEST_SECRET,
      { algorithm: "HS256", expiresIn: -10 }
    );

    expect(verifyAdminSession(expired)).toBeNull();
  });

  it("rejects a validly signed token without the admin role", () => {
    const token = signToken({
      userId: "admin-user",
      username: "admin",
      role: "user",
    });

    expect(verifyAdminSession(token)).toBeNull();
  });

  it("fails closed when JWT_SECRET is missing or too short", () => {
    vi.stubEnv("JWT_SECRET", "short");

    expect(() => createAdminSession("admin")).toThrow(/JWT_SECRET/);
    expect(
      verifyAdminSession(
        signToken({ userId: "admin-user", username: "admin", role: "admin" })
      )
    ).toBeNull();
  });

  it("reads and verifies the session cookie from a request", () => {
    const token = createAdminSession("admin");
    const valid = new NextRequest("http://localhost/admin/dashboard", {
      headers: { cookie: `admin_session=${token}` },
    });
    const forged = new NextRequest("http://localhost/admin/dashboard", {
      headers: { cookie: "admin_session=authenticated" },
    });
    const missing = new NextRequest("http://localhost/admin/dashboard");

    expect(getAdminSessionFromRequest(valid)?.username).toBe("admin");
    expect(getAdminSessionFromRequest(forged)).toBeNull();
    expect(getAdminSessionFromRequest(missing)).toBeNull();
  });

  it("sets secure, httpOnly, sameSite cookie attributes", () => {
    const response = NextResponse.json({ success: true });
    setAdminSessionCookie("signed-token", response);

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("admin_session=signed-token");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie.toLowerCase()).toContain("samesite=strict");
    expect(setCookie).toContain("Path=/");
    expect(setCookie).toContain("Max-Age=86400");
  });

  it("clears the session cookie with maxAge 0", () => {
    const response = NextResponse.json({ success: true });
    clearAdminSessionCookie(response);

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("admin_session=");
    expect(setCookie).toContain("Max-Age=0");
    expect(setCookie).toContain("HttpOnly");
  });
});
