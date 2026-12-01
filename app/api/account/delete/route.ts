import { NextRequest, NextResponse } from "next/server";
import { getSession, sessionCookie } from "@/lib/session";
import { deleteMember } from "@/lib/members";

export async function POST(req: NextRequest) {
  const s = await getSession();
  if (s) await deleteMember(s.m);
  const res = NextResponse.redirect(new URL("/account?deleted=1", req.url), 303);
  res.cookies.delete(sessionCookie.name);
  return res;
}
