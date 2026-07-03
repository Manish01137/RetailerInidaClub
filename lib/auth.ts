import { createHash } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "rci_admin";

/**
 * Derive an opaque session token from the admin password so the raw
 * password is never stored in the cookie. Changing ADMIN_PASSWORD
 * invalidates all existing sessions.
 */
export function sessionToken(): string {
  const pw = process.env.ADMIN_PASSWORD || "";
  return createHash("sha256").update(`rci::${pw}`).digest("hex");
}

export function isValidPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  // constant-ish comparison
  if (candidate.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export function isAuthed(): boolean {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return !!token && token === sessionToken();
}
