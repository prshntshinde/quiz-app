import jwt from "jsonwebtoken";
import { NextResponse, type NextRequest } from "next/server";

const JWT_EXPIRES_IN = "24h";
const MIN_JWT_SECRET_LENGTH = 32;

export interface AdminSession {
  userId: string;
  username: string;
  role: "admin";
  exp: number;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be set to a string of at least ${MIN_JWT_SECRET_LENGTH} characters`
    );
  }
  return secret;
}

export function createAdminSession(username: string): string {
  return jwt.sign(
    {
      userId: "admin-user",
      username,
      role: "admin",
    },
    getJwtSecret(),
    { algorithm: "HS256", expiresIn: JWT_EXPIRES_IN }
  );
}

export function verifyAdminSession(token: string): AdminSession | null {
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      decoded.role !== "admin" ||
      typeof decoded.userId !== "string" ||
      typeof decoded.username !== "string" ||
      typeof decoded.exp !== "number"
    ) {
      return null;
    }

    return decoded as AdminSession;
  } catch {
    return null;
  }
}

export function getAdminSessionFromRequest(request: NextRequest) {
  const token = request.cookies.get("admin_session")?.value;

  if (!token) {
    return null;
  }

  return verifyAdminSession(token);
}

export function setAdminSessionCookie(token: string, response: NextResponse) {
  response.cookies.set("admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24, // 24 hours
    path: "/",
  });
  return response;
}

export function clearAdminSessionCookie(response: NextResponse) {
  response.cookies.set("admin_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });
  return response;
}
