import "server-only";
import { createClient } from "@supabase/supabase-js";
import { config } from "./config";

const admin = () => createClient(config.supabaseUrl, config.supabaseSecretKey, { auth: { persistSession: false } });

export async function upsertMember(lineUserId: string, displayName: string) {
  const { data, error } = await admin()
    .from("members")
    .upsert({ line_user_id: lineUserId, display_name: displayName, last_seen_at: new Date().toISOString() }, { onConflict: "line_user_id" })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function getMember(id: string) {
  const { data } = await admin().from("members").select("id,display_name,free_left,credits").eq("id", id).maybeSingle();
  return data as { id: string; display_name: string; free_left: number; credits: number } | null;
}

export async function spendCompare(memberId: string, ids: number[]) {
  const { data, error } = await admin().rpc("use_compare", { p_member: memberId, p_ids: ids, p_paywall: config.paywall });
  if (error) throw new Error(error.message);
  const r = (Array.isArray(data) ? data[0] : data) as { ok: boolean; free_left: number; credits: number; charged: string };
  return r;
}

/** PDPA: remove the account and its compare history. */
export async function deleteMember(id: string) {
  const { error } = await admin().from("members").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
