import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createQuiz, deleteQuiz, updateQuiz } from "./quiz";
import { createAdminSession } from "@/lib/auth/session";

const {
  cookiesMock,
  connectMongoDBMock,
  createMock,
  findByIdMock,
  findByIdAndUpdateMock,
  revalidatePathMock,
} = vi.hoisted(() => ({
  cookiesMock: vi.fn(),
  connectMongoDBMock: vi.fn().mockResolvedValue(undefined),
  createMock: vi.fn(),
  findByIdMock: vi.fn(),
  findByIdAndUpdateMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock("next/headers", () => ({ cookies: cookiesMock }));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/libs/mongodb", () => ({ default: connectMongoDBMock }));
vi.mock("@/models/quiz", () => ({
  Quiz: {
    create: createMock,
    findById: findByIdMock,
    findByIdAndUpdate: findByIdAndUpdateMock,
  },
}));

const TEST_SECRET = "test-jwt-secret-abcdefghijklmnopqrstuvwxyz-123456";
const QUIZ_ID = "507f1f77bcf86cd799439011";

function setCookie(value?: string) {
  cookiesMock.mockResolvedValue({
    get: vi.fn().mockReturnValue(value === undefined ? undefined : { value }),
  });
}

function quizForm(withId = false): FormData {
  const formData = new FormData();
  if (withId) formData.append("id", QUIZ_ID);
  formData.append("title", "React Quiz");
  formData.append("description", "React fundamentals");
  return formData;
}

describe("quiz server action authorization", () => {
  beforeEach(() => {
    vi.stubEnv("JWT_SECRET", TEST_SECRET);
    connectMongoDBMock.mockClear();
    createMock.mockReset();
    findByIdMock.mockReset();
    findByIdAndUpdateMock.mockReset();
    revalidatePathMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    cookiesMock.mockReset();
  });

  it.each([
    ["createQuiz", () => createQuiz(quizForm())],
    ["deleteQuiz", () => deleteQuiz(quizForm(true))],
    ["updateQuiz", () => updateQuiz(quizForm(true))],
  ])("%s rejects missing or forged sessions before touching the database", async (_name, invoke) => {
    for (const value of [undefined, "authenticated"]) {
      setCookie(value);
      await expect(invoke()).rejects.toThrow(/^Unauthorized$/);
    }

    expect(connectMongoDBMock).not.toHaveBeenCalled();
    expect(createMock).not.toHaveBeenCalled();
    expect(findByIdAndUpdateMock).not.toHaveBeenCalled();
  });

  it("checks authorization before field validation", async () => {
    setCookie(undefined);

    await expect(createQuiz(new FormData())).rejects.toThrow(/^Unauthorized$/);
    expect(connectMongoDBMock).not.toHaveBeenCalled();
  });

  it("creates a quiz for a valid admin session", async () => {
    setCookie(createAdminSession("admin"));
    createMock.mockResolvedValue({ _id: QUIZ_ID });

    await expect(createQuiz(quizForm())).resolves.toEqual({
      message: "Quiz created successfully.",
    });
    expect(connectMongoDBMock).toHaveBeenCalledTimes(1);
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(revalidatePathMock).toHaveBeenCalledWith("/admin/quiz");
  });

  it("deletes a quiz for a valid admin session", async () => {
    setCookie(createAdminSession("admin"));
    findByIdAndUpdateMock.mockResolvedValue({ _id: QUIZ_ID });

    await expect(deleteQuiz(quizForm(true))).resolves.toEqual({
      message: "Quiz deleted successfully.",
    });
    expect(findByIdAndUpdateMock).toHaveBeenCalledTimes(1);
  });

  it("updates a quiz for a valid admin session", async () => {
    setCookie(createAdminSession("admin"));
    findByIdMock.mockResolvedValue({
      title: "Old title",
      description: "Old description",
    });
    findByIdAndUpdateMock.mockResolvedValue({ _id: QUIZ_ID });

    await expect(updateQuiz(quizForm(true))).resolves.toEqual({
      message: "Quiz updated successfully.",
    });
    expect(findByIdMock).toHaveBeenCalledWith(QUIZ_ID);
    expect(findByIdAndUpdateMock).toHaveBeenCalledTimes(1);
  });
});
