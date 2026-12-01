// All switches live here. Values come from Vercel environment variables.
const env = (k: string) => (process.env[k] || "").trim();

import crypto from "node:crypto";

const secretKey = env("SUPABASE_SECRET_KEY") || env("SUPABASE_SERVICE_ROLE_KEY");

export const config = {
  siteUrl: env("SITE_URL") || (env("VERCEL_PROJECT_PRODUCTION_URL") ? `https://${env("VERCEL_PROJECT_PRODUCTION_URL")}` : "http://localhost:3000"),
  supabaseUrl: env("SUPABASE_URL") || env("NEXT_PUBLIC_SUPABASE_URL"),
  supabasePublicKey: env("SUPABASE_PUBLISHABLE_KEY") || env("SUPABASE_ANON_KEY") || env("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseSecretKey: secretKey,
  /** Signs login cookies. If SESSION_SECRET is not set, one is derived from the Supabase secret key. */
  sessionSecret: env("SESSION_SECRET") || (secretKey ? crypto.createHash("sha256").update("school-wall-session:" + secretKey).digest("base64url") : ""),
  lineChannelId: env("LINE_LOGIN_CHANNEL_ID"),
  lineChannelSecret: env("LINE_LOGIN_CHANNEL_SECRET"),
  /** e.g. https://line.me/R/ti/p/@schoolwall — leave empty until the LINE Official Account exists */
  lineOaUrl: env("LINE_OA_URL"),
  /** "true" once PromptPay works: after 3 free compares, parents need credits */
  paywall: env("PAYWALL_ENABLED") === "true",
  /** local previews only: show the raw seed data, clearly labelled. Never on the live site. */
  demo: env("DEMO_DATA") === "1" && env("VERCEL_ENV") !== "production",
  /** shown on the privacy and sources pages */
  contactEmail: env("CONTACT_EMAIL"),
  companyName: env("COMPANY_NAME") || "Lighthous",
  freeCompares: 3,
  creditPack: { credits: 10, priceThb: 49 },
};

/** LINE login is switched on only when every key it needs is set. */
export const loginEnabled = () =>
  !!(config.lineChannelId && config.lineChannelSecret && config.sessionSecret && config.supabaseUrl && config.supabaseSecretKey);

/** Thai academic year now (school year starts in May). Dec 2026 -> 2569. */
export function currentAcademicYear(d = new Date()) {
  const be = d.getFullYear() + 543;
  return d.getMonth() < 4 ? be - 1 : be;
}

/** Only allow going back to a page on our own site. */
export const safeNext = (n: string | null | undefined) => (n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n : "/");
