// Starts the built app on a throwaway MongoDB, so E2E tests never touch the database in .env.local.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

// Windows kills this process without cleanup, so reuse one folder instead of leaving a new one each run.
const dbPath = path.resolve("node_modules/.cache/e2e-mongodb");
rmSync(dbPath, { recursive: true, force: true });
mkdirSync(dbPath, { recursive: true });

const database = await MongoMemoryServer.create({ instance: { dbPath } });
const uri = database.getUri("quiz-app-e2e");

// Enough quizzes for a second page, each with questions to open.
const now = new Date();
const shared = { deletedAt: null, createdAt: now, updatedAt: now };
const quizzes = Array.from({ length: 8 }, (_, i) => ({
  _id: new mongoose.Types.ObjectId(),
  title: `Seed Quiz ${i + 1}`,
  description: "Seed",
  isComplete: false,
  isActive: true,
  history: [],
  ...shared,
}));
// Long and Marathi text, so `npm run screenshots` shows how real questions wrap.
const texts = {
  2: {
    question:
      "According to the book of Exodus, which of these events took place while the people of Israel were camped at the foot of Mount Sinai?",
    optionA: "They made a golden calf and worshipped it",
    optionB: "They crossed the Red Sea on dry ground",
    optionC: "They marched around the walls of Jericho",
    optionD: "They chose Saul to be their first king",
    explanation: "Exodus 32",
  },
  3: {
    question: "येशूचा जन्म कोठे झाला?",
    optionA: "बेथलेहेम",
    optionB: "नासरेथ",
    optionC: "यरुशलेम",
    optionD: "यरीहो",
  },
};
const questions = quizzes.flatMap((quiz) =>
  [1, 2, 3].map((n) => ({
    quiz_id: quiz._id,
    question_id: n,
    question: `Seed question ${n}`,
    optionA: "A",
    optionB: "B",
    optionC: "C",
    optionD: "D",
    answer: 0,
    explanation: "",
    isUsed: false,
    ...texts[n],
    ...shared,
  }))
);
await mongoose.connect(uri);
await mongoose.connection.collection("quizzes").insertMany(quizzes);
await mongoose.connection.collection("questions").insertMany(questions);
await mongoose.disconnect();

const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start"], {
  env: { ...process.env, MONGODB_URI: uri },
  stdio: "inherit",
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => app.kill(signal));
app.on("exit", async (code) => {
  await database.stop();
  process.exit(code ?? 0);
});
