import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "./route";
import { createAdminSession } from "@/lib/auth/session";

const { connectMongoDBMock, findMock, countDocumentsMock, findOneMock, createMock } =
  vi.hoisted(() => ({
    connectMongoDBMock: vi.fn().mockResolvedValue(undefined),
    findMock: vi.fn(),
    countDocumentsMock: vi.fn(),
    findOneMock: vi.fn(),
    createMock: vi.fn(),
  }));

vi.mock("@/libs/mongodb", () => ({ default: connectMongoDBMock }));
vi.mock("@/models/quiz", () => ({
  Questions: {
    find: findMock,
    countDocuments: countDocumentsMock,
    findOne: findOneMock,
    create: createMock,
  },
}));

const TEST_SECRET = "test-jwt-secret-abcdefghijklmnopqrstuvwxyz-123456";

const validBody = JSON.stringify({
  question: "What is React?",
  optionA: "Library",
  optionB: "Framework",
  optionC: "Language",
  optionD: "Tool",
  answer: 0,
  quiz_id: "507f1f77bcf86cd799439011",
});

function postRequest(body: string, cookieValue?: string, contentType = "application/json") {
  const headers: Record<string, string> = { "content-type": contentType };
  if (cookieValue !== undefined) {
    headers.cookie = `admin_session=${cookieValue}`;
  }
  return new NextRequest("http://localhost/api/v1/questions", {
    method: "POST",
    headers,
    body,
  });
}

function getRequest(cookieValue?: string) {
  return new NextRequest("http://localhost/api/v1/questions", {
    headers: cookieValue === undefined ? {} : { cookie: `admin_session=${cookieValue}` },
  });
}

describe("/api/v1/questions authorization", () => {
  beforeEach(() => {
    vi.stubEnv("JWT_SECRET", TEST_SECRET);
    connectMongoDBMock.mockClear();
    findMock.mockReset();
    countDocumentsMock.mockReset();
    findOneMock.mockReset();
    createMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("rejects a request without a session cookie before validation or DB", async () => {
    const response = await POST(postRequest(validBody));
    const responseNoContentType = await POST(postRequest("{}", undefined, "text/plain"));

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "Unauthorized" });
    expect(responseNoContentType.status).toBe(401);
    expect(connectMongoDBMock).not.toHaveBeenCalled();
    expect(findOneMock).not.toHaveBeenCalled();
    expect(createMock).not.toHaveBeenCalled();
  });

  it("rejects the legacy forged cookie value", async () => {
    const response = await POST(postRequest(validBody, "authenticated"));

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "Unauthorized" });
    expect(createMock).not.toHaveBeenCalled();
  });

  it("fails closed when JWT_SECRET is missing", async () => {
    vi.stubEnv("JWT_SECRET", "");
    const response = await POST(postRequest(validBody, "anything"));

    expect(response.status).toBe(401);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("creates a question for a valid admin session", async () => {
    const token = createAdminSession("admin");
    findOneMock.mockReturnValue({
      sort: () => ({ select: () => ({ lean: async () => null }) }),
    });
    createMock.mockResolvedValue({ _id: "507f1f77bcf86cd799439012" });

    const response = await POST(postRequest(validBody, token));

    expect(response.status).toBe(201);
    const json = await response.json();
    expect(json).toMatchObject({
      message: "Question created",
      question: { _id: "507f1f77bcf86cd799439012" },
    });
    expect(connectMongoDBMock).toHaveBeenCalledTimes(1);
    expect(createMock).toHaveBeenCalledTimes(1);
  });

  it.each([undefined, "authenticated"])(
    "rejects GET with cookie %s before reading the DB",
    async (cookieValue) => {
      const response = await GET(getRequest(cookieValue));

      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toEqual({ error: "Unauthorized" });
      expect(connectMongoDBMock).not.toHaveBeenCalled();
      expect(findMock).not.toHaveBeenCalled();
    }
  );

  it("lists questions for a valid admin session", async () => {
    findMock.mockReturnValue({
      skip: () => ({ limit: () => ({ lean: async () => [] }) }),
    });
    countDocumentsMock.mockResolvedValue(0);

    const response = await GET(getRequest(createAdminSession("admin")));

    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.questions).toEqual([]);
    expect(connectMongoDBMock).toHaveBeenCalledTimes(1);
  });
});
