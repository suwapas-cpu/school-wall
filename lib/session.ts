import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { config } from "./config";

export type Session = { m: string; n: string; exp: number };
const NAME = "sw_session";

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const sign = (data: string) => crypto.createHmac("sha256", config.sessionSecret).update(data).digest("base64url");

export function seal(obj: object) {
  const data = b64(JSON.stringify(obj));
  return `${data}.${sign(data)}`;
}
export function unseal<T>(token: string | undefined): T | null {
  if (!token || !config.sessionSecret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;
  const want = sign(data);
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  try {
    const v = JSON.parse(Buffer.from(data, "base64url").toString()) as T & { exp?: number };
    if (v.exp && v.exp < Date.now()) return null;
    return v;
  } catch {
    return null;
  }
}

export async function getSession() {
  return unseal<Session>((await cookies()).get(NAME)?.value);
}

export const sessionCookie = {
  name: NAME,
  options: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 24 * 60 },
};
