import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { requireAdminSession } from "./admin";
import { createAdminSession } from "./session";

const { cookiesMock } = vi.hoisted(() => ({ cookiesMock: vi.fn() }));

vi.mock("next/headers", () => ({ cookies: cookiesMock }));

const TEST_SECRET = "test-jwt-secret-abcdefghijklmnopqrstuvwxyz-123456";

function mockCookie(value?: string) {
  cookiesMock.mockResolvedValue({
    get: vi.fn().mockReturnValue(value === undefined ? undefined : { value }),
  });
}

describe("requireAdminSession", () => {
  beforeEach(() => {
    vi.stubEnv("JWT_SECRET", TEST_SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    cookiesMock.mockReset();
  });

  it("returns the admin session for a valid signed cookie", async () => {
    mockCookie(createAdminSession("admin"));

    const session = await requireAdminSession();

    expect(session.username).toBe("admin");
    expect(session.role).toBe("admin");
  });

  it("rejects a missing cookie", async () => {
    mockCookie();

    await expect(requireAdminSession()).rejects.toThrow(/^Unauthorized$/);
  });

  it("rejects the legacy forged cookie value", async () => {
    mockCookie("authenticated");

    await expect(requireAdminSession()).rejects.toThrow(/^Unauthorized$/);
  });

  it("rejects a token signed with a different secret", async () => {
    vi.stubEnv("JWT_SECRET", "another-secret-abcdefghijklmnopqrstuvwxyz-123456");
    const foreignToken = createAdminSession("admin");
    vi.stubEnv("JWT_SECRET", TEST_SECRET);
    mockCookie(foreignToken);

    await expect(requireAdminSession()).rejects.toThrow(/^Unauthorized$/);
  });

  it("fails closed when JWT_SECRET is missing", async () => {
    vi.stubEnv("JWT_SECRET", "");
    mockCookie("anything");

    await expect(requireAdminSession()).rejects.toThrow(/^Unauthorized$/);
  });
});
