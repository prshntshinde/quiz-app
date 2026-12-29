// @vitest-environment node
import { addQuestion, addQuiz, DELETED, setupTestDatabase, UNKNOWN_ID } from "@/test/database";
import { Questions } from "@/models/quiz";
import { getAllQuestions, getQuestionById } from "./questions";

setupTestDatabase();
beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("getAllQuestions", () => {
  it("returns the newest first, one page at a time, and does not count deleted questions", async () => {
    const { _id } = await addQuiz();
    for (const n of [1, 2, 3]) await addQuestion(_id, n, { createdAt: new Date(2026, 0, n) });
    await addQuestion(_id, 4, { createdAt: new Date(2026, 0, 4), ...DELETED });

    const first = await getAllQuestions(1, 2);
    expect(first).toMatchObject({ total: 3, page: 1, totalPages: 2 });
    expect(first.questions.map((q) => q.question_id)).toEqual([3, 2]);
    expect((await getAllQuestions(2, 2)).questions.map((q) => q.question_id)).toEqual([1]);
  });

  it("returns no pages when there are no questions", async () => {
    expect(await getAllQuestions()).toEqual({ questions: [], total: 0, page: 1, totalPages: 0 });
  });
});

describe("getQuestionById", () => {
  it("returns every field the edit form needs", async () => {
    const quiz = await addQuiz();
    const saved = await addQuestion(quiz._id, 7, { explanation: "Genesis 6" });

    expect(await getQuestionById(String(saved._id))).toEqual({
      _id: String(saved._id),
      question: "Question text 7",
      optionA: "Moses",
      optionB: "Noah",
      optionC: "Abraham",
      optionD: "David",
      answer: 1,
      explanation: "Genesis 6",
      quiz_id: String(quiz._id),
      question_id: 7,
      isUsed: false,
    });
  });

  it("returns null for invalid, unknown and deleted ids", async () => {
    const deleted = await addQuestion(UNKNOWN_ID, 1, DELETED);
    for (const id of ["not-an-id", UNKNOWN_ID, String(deleted._id)]) expect(await getQuestionById(id)).toBeNull();
  });
});

it("hides database errors from callers", async () => {
  vi.spyOn(Questions, "find").mockImplementation(() => {
    throw new Error("secret-host refused");
  });
  await expect(getAllQuestions()).rejects.toThrow(/^Failed to fetch questions\.$/);
});
