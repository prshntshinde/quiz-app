// @vitest-environment node
import { addQuiz, DELETED, setupTestDatabase, UNKNOWN_ID } from "@/test/database";
import { Quiz } from "@/models/quiz";
import { getAllQuizzes, getAllQuizzesPaginated, getQuizById } from "./quizzes";

setupTestDatabase();
beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("getAllQuizzes", () => {
  it("returns saved quizzes with plain ids and history, without deleted ones", async () => {
    const updatedAt = new Date("2026-02-03");
    const quiz = await addQuiz({ history: [{ title: "Old name", description: "Old text", updatedAt }] });
    await addQuiz({ title: "Gone", ...DELETED });

    expect(await getAllQuizzes()).toEqual([
      {
        _id: String(quiz._id),
        title: "Old Testament",
        description: "Round one",
        isComplete: false,
        isActive: true,
        history: [{ title: "Old name", description: "Old text", updatedAt: String(updatedAt) }],
      },
    ]);
  });

  it("includes quizzes saved before the deletedAt field existed", async () => {
    await Quiz.collection.insertOne({ title: "Early quiz", description: "x" } as never);
    expect((await getAllQuizzes()).map((q) => q.title)).toEqual(["Early quiz"]);
  });
});

describe("getAllQuizzesPaginated", () => {
  it("returns the newest first, one page at a time, and does not count deleted quizzes", async () => {
    for (const day of [1, 2, 3]) await addQuiz({ title: `Day ${day}`, createdAt: new Date(2026, 0, day) });
    await addQuiz({ title: "Gone", createdAt: new Date(2026, 0, 4), ...DELETED });

    const first = await getAllQuizzesPaginated(1, 2);
    expect(first).toMatchObject({ total: 3, page: 1, totalPages: 2 });
    expect(first.quizzes.map((q) => q.title)).toEqual(["Day 3", "Day 2"]);
    expect((await getAllQuizzesPaginated(2, 2)).quizzes.map((q) => q.title)).toEqual(["Day 1"]);
  });
});

describe("getQuizById", () => {
  it("finds a quiz", async () => {
    const quiz = await addQuiz();
    expect(await getQuizById(String(quiz._id))).toMatchObject({ _id: String(quiz._id), title: "Old Testament" });
  });

  it("returns null for invalid, unknown and deleted ids", async () => {
    const deleted = await addQuiz(DELETED);
    for (const id of ["not-an-id", UNKNOWN_ID, String(deleted._id)]) expect(await getQuizById(id)).toBeNull();
  });
});

it("hides database errors from callers", async () => {
  vi.spyOn(Quiz, "find").mockImplementation(() => {
    throw new Error("secret-host refused");
  });
  await expect(getAllQuizzes()).rejects.toThrow(/^Failed to fetch quizzes\.$/);
  await expect(getAllQuizzesPaginated()).rejects.toThrow(/^Failed to fetch quizzes\.$/);
});
