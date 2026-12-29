// @vitest-environment node
import { addQuestion, setupTestDatabase, UNKNOWN_ID } from "@/test/database";
import { Questions, Quiz } from "./quiz";

setupTestDatabase();

it("fills in defaults for a new quiz and question", async () => {
  expect(await Quiz.create({ title: "Final", description: "Round three" })).toMatchObject({
    isComplete: false,
    isActive: true,
    deletedAt: null,
  });
  expect(await addQuestion(UNKNOWN_ID, 1)).toMatchObject({ explanation: "", isUsed: false, deletedAt: null });
});

it("refuses incomplete records and answers outside the four options", async () => {
  await expect(Quiz.create({ title: "No description" })).rejects.toThrow("description");
  await expect(addQuestion(UNKNOWN_ID, 1, { optionD: "" })).rejects.toThrow("optionD");
  await expect(addQuestion(UNKNOWN_ID, 1, { answer: 4 })).rejects.toThrow("answer");
});

it("refuses the same question number twice in one quiz", async () => {
  await addQuestion(UNKNOWN_ID, 1);
  await expect(addQuestion(UNKNOWN_ID, 1)).rejects.toThrow("duplicate key");
  expect(await Questions.countDocuments()).toBe(1);
});
