import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  createAdminSession,
  setAdminSessionCookie,
  clearAdminSessionCookie,
  getAdminSessionFromRequest,
} from "@/lib/auth/session";
import {
  clearLoginAttempts,
  countLoginAttempt,
  getClientAddress,
} from "@/lib/auth/loginRateLimit";

function getAdminCredentials() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    return null;
  }

  return { username, password };
}

export async function POST(request: NextRequest) {
  try {
    const credentials = getAdminCredentials();

    if (!credentials) {
      console.error("ADMIN_USERNAME and ADMIN_PASSWORD must be set");
      return NextResponse.json(
        { success: false, message: "Server error" },
        { status: 500 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request" },
        { status: 400 }
      );
    }

    const address = getClientAddress(request);
    const waitSeconds = await countLoginAttempt(address);
    if (waitSeconds > 0) {
      const minutes = Math.ceil(waitSeconds / 60);
      return NextResponse.json(
        {
          success: false,
          message: `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
        },
        { status: 429, headers: { "Retry-After": String(waitSeconds) } }
      );
    }

    const { username, password } =
      typeof body === "object" && body !== null
        ? (body as Record<string, unknown>)
        : {};

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      username !== credentials.username ||
      password !== credentials.password
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    await clearLoginAttempts(address);
    const token = createAdminSession(username);
    const response = NextResponse.json({ success: true });

    return setAdminSessionCookie(token, response);
  } catch (error) {
    console.error("POST /api/auth error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  return clearAdminSessionCookie(response);
}

export async function GET(request: NextRequest) {
  const session = getAdminSessionFromRequest(request);
  return NextResponse.json({
    authenticated: !!session,
  });
}
