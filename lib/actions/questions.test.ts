// @vitest-environment node
import { addQuestion, addQuiz, DELETED, setupTestDatabase, UNKNOWN_ID } from "@/test/database";
import { Questions } from "@/models/quiz";
import { createQuestion, deleteQuestion, updateQuestion } from "./questions";

// Sign-in is covered by questions.security.test.ts.
vi.mock("@/lib/auth/admin", () => ({ requireAdminSession: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

setupTestDatabase();

function form(values: Record<string, unknown>) {
  const data = new FormData();
  const all = {
    question: "Who built the ark?",
    option1: "Moses",
    option2: "Noah",
    option3: "Abraham",
    option4: "David",
    answer: 1,
    explanation: "Genesis 6",
    ...values,
  };
  for (const [key, value] of Object.entries(all)) data.append(key, String(value));
  return data;
}

describe("createQuestion", () => {
  it("saves each option in its own place", async () => {
    const quiz = await addQuiz();
    await createQuestion(form({ quiz_id: quiz._id }));

    expect(await Questions.findOne().lean()).toMatchObject({
      question: "Who built the ark?",
      optionA: "Moses",
      optionB: "Noah",
      optionC: "Abraham",
      optionD: "David",
      answer: 1,
      explanation: "Genesis 6",
      quiz_id: quiz._id,
      question_id: 1,
      deletedAt: null,
    });
  });

  it("numbers questions per quiz and never reuses a deleted number", async () => {
    const quiz = await addQuiz();
    const other = await addQuiz();
    await addQuestion(other._id, 9);
    await addQuestion(quiz._id, 1);
    await addQuestion(quiz._id, 2, DELETED);

    await createQuestion(form({ quiz_id: quiz._id, question: "Next" }));
    expect((await Questions.findOne({ question: "Next" }))?.question_id).toBe(3);
  });

  it.each([
    ["a missing question", { question: "" }, "All fields are required"],
    ["a missing option", { option3: "" }, "All fields are required"],
    ["an answer that is not a number", { answer: "B" }, "All fields are required"],
    ["an answer above 3", { answer: 4 }, "Answer must be between 0 and 3"],
    ["an answer below 0", { answer: -1 }, "Answer must be between 0 and 3"],
  ])("rejects %s and saves nothing", async (_case, values, message) => {
    await expect(createQuestion(form({ quiz_id: UNKNOWN_ID, ...values }))).rejects.toThrow(message);
    expect(await Questions.countDocuments()).toBe(0);
  });
});

describe("updateQuestion", () => {
  it("changes the question and keeps its number in the same quiz", async () => {
    const quiz = await addQuiz();
    const saved = await addQuestion(quiz._id, 5);
    await updateQuestion(form({ id: saved._id, quiz_id: quiz._id, option4: "Solomon", answer: 3 }));

    expect(await Questions.findById(saved._id).lean()).toMatchObject({
      question: "Who built the ark?",
      optionD: "Solomon",
      answer: 3,
      question_id: 5,
    });
  });

  it("takes the next free number when it moves to another quiz", async () => {
    const from = await addQuiz();
    const to = await addQuiz();
    const saved = await addQuestion(from._id, 1);
    await addQuestion(to._id, 1);
    await updateQuestion(form({ id: saved._id, quiz_id: to._id }));

    expect(await Questions.findById(saved._id).lean()).toMatchObject({ quiz_id: to._id, question_id: 2 });
  });

  it("rejects a bad answer and leaves the question unchanged", async () => {
    const saved = await addQuestion(UNKNOWN_ID, 1);
    await expect(updateQuestion(form({ id: saved._id, quiz_id: UNKNOWN_ID, answer: 4 }))).rejects.toThrow(
      "Answer must be between 0 and 3"
    );
    expect((await Questions.findById(saved._id))?.question).toBe("Question text 1");
  });

  it("says when the question does not exist", async () => {
    await expect(updateQuestion(form({ id: UNKNOWN_ID, quiz_id: UNKNOWN_ID }))).rejects.toThrow("Question not found");
  });
});

describe("deleteQuestion", () => {
  it("marks only that question as deleted and keeps the record", async () => {
    const saved = await addQuestion(UNKNOWN_ID, 1);
    const other = await addQuestion(UNKNOWN_ID, 2);
    await deleteQuestion(form({ id: saved._id }));

    expect((await Questions.findById(saved._id))?.deletedAt).toBeInstanceOf(Date);
    expect((await Questions.findById(other._id))?.deletedAt).toBeNull();
  });

  it("rejects a missing or unknown id", async () => {
    await expect(deleteQuestion(new FormData())).rejects.toThrow("Question ID is required");
    await expect(deleteQuestion(form({ id: UNKNOWN_ID }))).rejects.toThrow("Question not found");
  });
});
