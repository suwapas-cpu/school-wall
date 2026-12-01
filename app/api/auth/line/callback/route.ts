import { NextRequest, NextResponse } from "next/server";
import { config, loginEnabled } from "@/lib/config";
import { seal, sessionCookie, unseal } from "@/lib/session";
import { upsertMember } from "@/lib/members";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const saved = unseal<{ state: string; nonce: string; next: string }>(req.cookies.get("sw_oauth")?.value);
  const back = (path: string) => {
    const res = NextResponse.redirect(new URL(path, config.siteUrl));
    res.cookies.delete("sw_oauth");
    return res;
  };
  if (!loginEnabled() || !saved || q.get("state") !== saved.state || !q.get("code")) return back("/?login=failed");

  try {
    const redirect_uri = `${config.siteUrl}/api/auth/line/callback`;
    const tok = await fetch("https://api.line.me/oauth2/v2.1/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", code: q.get("code")!, redirect_uri, client_id: config.lineChannelId, client_secret: config.lineChannelSecret }),
    }).then((r) => r.json());
    if (!tok.id_token) throw new Error("no id_token");
    const who = await fetch("https://api.line.me/oauth2/v2.1/verify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ id_token: tok.id_token, client_id: config.lineChannelId, nonce: saved.nonce }),
    }).then((r) => r.json());
    if (!who.sub) throw new Error("verify failed");
    const memberId = await upsertMember(who.sub, who.name || "");
    const res = back(saved.next || "/");
    res.cookies.set(sessionCookie.name, seal({ m: memberId, n: who.name || "", exp: Date.now() + sessionCookie.options.maxAge * 1000 }), sessionCookie.options);
    return res;
  } catch (e) {
    console.error("LINE login failed", e);
    return back("/?login=failed");
  }
}
