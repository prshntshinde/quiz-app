// @vitest-environment node
import { addQuiz, setupTestDatabase, UNKNOWN_ID } from "@/test/database";
import { Quiz } from "@/models/quiz";
import { createQuiz, deleteQuiz, updateQuiz } from "./quiz";

// Sign-in is covered by quiz.security.test.ts.
vi.mock("@/lib/auth/admin", () => ({ requireAdminSession: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

setupTestDatabase();

function form(values: Record<string, unknown>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.append(key, String(value));
  return data;
}

it("creates a quiz, but not without a description", async () => {
  await createQuiz(form({ title: "Final", description: "Round three" }));
  await expect(createQuiz(form({ title: "No description" }))).rejects.toThrow("Title and description are required");

  expect(await Quiz.find().lean()).toMatchObject([
    { title: "Final", description: "Round three", isActive: true, deletedAt: null, history: [] },
  ]);
});

it("keeps the last ten earlier versions when a quiz is edited", async () => {
  const quiz = await addQuiz({ title: "Version 0" });
  for (let n = 1; n <= 11; n++) await updateQuiz(form({ id: quiz._id, title: `Version ${n}`, description: "x" }));

  const saved = await Quiz.findById(quiz._id).lean();
  expect(saved?.title).toBe("Version 11");
  expect(saved?.history.map((h) => h.title)).toEqual(Array.from({ length: 10 }, (_, i) => `Version ${i + 1}`));
});

it("marks only that quiz as deleted and keeps the record", async () => {
  const quiz = await addQuiz();
  const other = await addQuiz();
  await deleteQuiz(form({ id: quiz._id }));

  expect((await Quiz.findById(quiz._id))?.deletedAt).toBeInstanceOf(Date);
  expect((await Quiz.findById(other._id))?.deletedAt).toBeNull();
});

it("rejects missing and unknown ids", async () => {
  await expect(deleteQuiz(new FormData())).rejects.toThrow("Quiz ID is required");
  await expect(deleteQuiz(form({ id: UNKNOWN_ID }))).rejects.toThrow("Quiz not found");
  await expect(updateQuiz(form({ title: "x", description: "x" }))).rejects.toThrow("ID, title, and description are required");
  await expect(updateQuiz(form({ id: UNKNOWN_ID, title: "x", description: "x" }))).rejects.toThrow("Quiz not found");
});
