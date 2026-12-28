import { cookies } from "next/headers";
import { verifyAdminSession, type AdminSession } from "./session";

export async function requireAdminSession(): Promise<AdminSession> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  const session = token ? verifyAdminSession(token) : null;

  if (!session) {
    throw new Error("Unauthorized");
  }

  return session;
}
