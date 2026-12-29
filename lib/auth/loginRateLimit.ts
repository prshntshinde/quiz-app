import type { NextRequest } from "next/server";
import connectMongoDB from "@/libs/mongodb";
import { LoginAttempt } from "@/models/loginAttempt";

export const MAX_LOGIN_ATTEMPTS = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;

/** The caller's address. Vercel overwrites this header, so a visitor cannot fake it there. */
export function getClientAddress(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/**
 * Counts one login attempt and returns the seconds to wait, or 0 if it may go ahead.
 * Call it before checking the password, so parallel guesses cannot slip past the limit.
 */
export async function countLoginAttempt(address: string): Promise<number> {
  await connectMongoDB();
  const now = new Date();
  const isCurrent = { $gt: ["$expiresAt", now] };

  const count = () =>
    LoginAttempt.findOneAndUpdate(
      { _id: address },
      [
        {
          $set: {
            count: { $cond: [isCurrent, { $add: ["$count", 1] }, 1] },
            expiresAt: {
              $cond: [isCurrent, "$expiresAt", new Date(now.getTime() + LOGIN_WINDOW_MS)],
            },
          },
        },
      ],
      { upsert: true, returnDocument: "after", updatePipeline: true }
    )
      .orFail()
      .lean();

  // Two first attempts at once can both try to insert. The loser finds the record on its second try.
  const attempt = await count().catch((error) => {
    if (error?.code === 11000) return count();
    throw error;
  });

  if (attempt.count <= MAX_LOGIN_ATTEMPTS) return 0;
  return Math.ceil((attempt.expiresAt.getTime() - now.getTime()) / 1000);
}

export async function clearLoginAttempts(address: string) {
  await LoginAttempt.deleteOne({ _id: address });
}
