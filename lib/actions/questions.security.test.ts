import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import mongoose from "mongoose";
import { createQuestion, deleteQuestion, updateQuestion } from "./questions";
import { createAdminSession } from "@/lib/auth/session";

const {
  cookiesMock,
  connectMongoDBMock,
  createMock,
  findOneMock,
  findByIdMock,
  findByIdAndUpdateMock,
  revalidatePathMock,
} = vi.hoisted(() => ({
  cookiesMock: vi.fn(),
  connectMongoDBMock: vi.fn().mockResolvedValue(undefined),
  createMock: vi.fn(),
  findOneMock: vi.fn(),
  findByIdMock: vi.fn(),
  findByIdAndUpdateMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock("next/headers", () => ({ cookies: cookiesMock }));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/libs/mongodb", () => ({ default: connectMongoDBMock }));
vi.mock("@/models/quiz", () => ({
  Questions: {
    create: createMock,
    findOne: findOneMock,
    findById: findByIdMock,
    findByIdAndUpdate: findByIdAndUpdateMock,
  },
}));

const TEST_SECRET = "test-jwt-secret-abcdefghijklmnopqrstuvwxyz-123456";
const QUIZ_ID = "507f1f77bcf86cd799439011";
const QUESTION_ID = "507f1f77bcf86cd799439012";

function setCookie(value?: string) {
  cookiesMock.mockResolvedValue({
    get: vi.fn().mockReturnValue(value === undefined ? undefined : { value }),
  });
}

function questionForm(withId = false): FormData {
  const formData = new FormData();
  if (withId) formData.append("id", QUESTION_ID);
  formData.append("question", "What is React?");
  formData.append("option1", "Library");
  formData.append("option2", "Framework");
  formData.append("option3", "Language");
  formData.append("option4", "Tool");
  formData.append("answer", "0");
  formData.append("explanation", "React is a library");
  formData.append("quiz_id", QUIZ_ID);
  return formData;
}

describe("question server action authorization", () => {
  beforeEach(() => {
    vi.stubEnv("JWT_SECRET", TEST_SECRET);
    connectMongoDBMock.mockClear();
    createMock.mockReset();
    findOneMock.mockReset();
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
    ["createQuestion", () => createQuestion(questionForm())],
    ["deleteQuestion", () => deleteQuestion(questionForm(true))],
    ["updateQuestion", () => updateQuestion(questionForm(true))],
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

    await expect(createQuestion(new FormData())).rejects.toThrow(/^Unauthorized$/);
    expect(connectMongoDBMock).not.toHaveBeenCalled();
  });

  it("creates a question for a valid admin session", async () => {
    setCookie(createAdminSession("admin"));
    findOneMock.mockReturnValue({
      sort: () => ({ select: () => ({ lean: async () => null }) }),
    });
    createMock.mockResolvedValue({ _id: QUESTION_ID });

    await expect(createQuestion(questionForm())).resolves.toEqual({
      message: "Question created successfully.",
    });
    expect(connectMongoDBMock).toHaveBeenCalledTimes(1);
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(revalidatePathMock).toHaveBeenCalledWith("/admin/questions");
  });

  it("deletes a question for a valid admin session", async () => {
    setCookie(createAdminSession("admin"));
    findByIdAndUpdateMock.mockResolvedValue({ _id: QUESTION_ID });

    await expect(deleteQuestion(questionForm(true))).resolves.toEqual({
      message: "Question deleted successfully.",
    });
    expect(findByIdAndUpdateMock).toHaveBeenCalledTimes(1);
  });

  it("updates a question for a valid admin session", async () => {
    setCookie(createAdminSession("admin"));
    const saveMock = vi.fn().mockResolvedValue(undefined);
    findByIdMock.mockResolvedValue({
      quiz_id: new mongoose.Types.ObjectId(QUIZ_ID),
      save: saveMock,
    });

    await expect(updateQuestion(questionForm(true))).resolves.toEqual({
      message: "Question updated successfully.",
    });
    expect(findByIdMock).toHaveBeenCalledWith(QUESTION_ID);
    expect(saveMock).toHaveBeenCalledTimes(1);
  });
});
