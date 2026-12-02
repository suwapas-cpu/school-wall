import { NextResponse } from "next/server";
import { config, loginEnabled } from "@/lib/config";
import { getSiteData } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Setup check: shows whether data loads, never any key values. */
export async function GET() {
  const d = await getSiteData();
  return NextResponse.json({
    data: d.mode,
    schools: d.schools.length,
    schoolsWithNumbers: d.schools.filter((s) => s.history.length > 0).length,
    error: d.error ?? null,
    keys: { supabaseUrl: !!config.supabaseUrl, publicKey: !!config.supabasePublicKey, secretKey: !!config.supabaseSecretKey },
    lineLogin: loginEnabled(),
    paywall: config.paywall,
  });
}
