import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, afterEach, beforeAll } from "vitest";
import { LoginAttempt } from "@/models/loginAttempt";
import { Questions, Quiz } from "@/models/quiz";

/** Gives a test file its own temporary MongoDB, emptied after every test. */
export function setupTestDatabase() {
  let server: MongoMemoryServer;

  beforeAll(async () => {
    server = await MongoMemoryServer.create();
    await mongoose.connect(server.getUri());
    // Wait for the unique index on question numbers.
    await Questions.init();
  }, 180_000);

  afterEach(async () => {
    await Promise.all([Quiz.deleteMany({}), Questions.deleteMany({}), LoginAttempt.deleteMany({})]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await server?.stop();
  });
}

export function addQuiz(values: Record<string, unknown> = {}) {
  return Quiz.create({ title: "Old Testament", description: "Round one", ...values });
}

export function addQuestion(quizId: mongoose.Types.ObjectId | string, number: number, values: Record<string, unknown> = {}) {
  return Questions.create({
    question: `Question text ${number}`,
    optionA: "Moses",
    optionB: "Noah",
    optionC: "Abraham",
    optionD: "David",
    answer: 1,
    quiz_id: quizId,
    question_id: number,
    ...values,
  });
}

export const DELETED = { deletedAt: new Date("2026-01-01") };
export const UNKNOWN_ID = "507f1f77bcf86cd799439011";
