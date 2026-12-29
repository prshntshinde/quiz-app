// @vitest-environment node
import { NextRequest } from "next/server";
import { addQuestion, DELETED, setupTestDatabase, UNKNOWN_ID } from "@/test/database";
import { Questions } from "@/models/quiz";
import { GET, POST } from "./route";

// Sign-in is covered by route.auth.test.ts.
vi.mock("@/lib/auth/session", () => ({ getAdminSessionFromRequest: () => ({ username: "admin" }) }));

setupTestDatabase();

const URL = "http://localhost/api/v1/questions";
const valid = {
  question: "Who built the ark?",
  optionA: "Moses",
  optionB: "Noah",
  optionC: "Abraham",
  optionD: "David",
  answer: 1,
  quiz_id: UNKNOWN_ID,
};
const get = (query = "") => GET(new NextRequest(URL + query));
const post = (body: unknown, type = "application/json") =>
  POST(new NextRequest(URL, { method: "POST", headers: { "content-type": type }, body: JSON.stringify(body) }));

describe("GET", () => {
  it("pages through questions without the deleted ones", async () => {
    for (const n of [1, 2, 3]) await addQuestion(UNKNOWN_ID, n);
    await addQuestion(UNKNOWN_ID, 4, DELETED);

    const body = await (await get("?page=2&limit=2")).json();
    expect(body.pagination).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
    expect(body.questions).toHaveLength(1);
  });

  it.each(["?page=0", "?page=x", "?limit=0", "?limit=101"])("rejects %s", async (query) => {
    expect((await get(query)).status).toBe(400);
  });
});

describe("POST", () => {
  it("saves a question with the next number in its quiz", async () => {
    await addQuestion(UNKNOWN_ID, 4);
    expect((await post(valid)).status).toBe(201);
    expect(await Questions.findOne({ question: valid.question }).lean()).toMatchObject({ optionB: "Noah", answer: 1, question_id: 5 });
  });

  it.each([
    ["question", ""],
    ["question", "x".repeat(1001)],
    ["optionC", undefined],
    ["answer", 4],
    ["answer", "1"],
    ["explanation", 5],
    ["quiz_id", ""],
  ])("rejects a bad %s and saves nothing", async (field, value) => {
    const response = await post({ ...valid, [field]: value });
    expect(response.status).toBe(400);
    expect((await response.json()).details).toEqual([expect.stringContaining(field)]);
    expect(await Questions.countDocuments()).toBe(0);
  });

  it("accepts only JSON", async () => {
    expect((await post(valid, "text/plain")).status).toBe(415);
  });
});
