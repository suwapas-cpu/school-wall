import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { config, loginEnabled, safeNext } from "@/lib/config";
import { seal } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (!loginEnabled()) return NextResponse.redirect(new URL(next, req.url));
  const state = crypto.randomBytes(16).toString("base64url");
  const nonce = crypto.randomBytes(16).toString("base64url");
  const url = new URL("https://access.line.me/oauth2/v2.1/authorize");
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: config.lineChannelId,
    redirect_uri: `${config.siteUrl}/api/auth/line/callback`,
    state, nonce, scope: "profile openid",
    // shows "add our LINE Official Account as a friend" on the login screen, once the OA is linked to the channel
    ...(config.lineOaUrl ? { bot_prompt: "normal" } : {}),
  }).toString();
  const res = NextResponse.redirect(url);
  res.cookies.set("sw_oauth", seal({ state, nonce, next, exp: Date.now() + 10 * 60_000 }), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 600,
  });
  return res;
}
