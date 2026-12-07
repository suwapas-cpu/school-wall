import "server-only";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { config } from "./config";
import type { AdmissionRound, Fact, FeeKey, Level, Mark, Program, Ratio, School, Sector, Source, SourceLevel } from "./types";

type Row = { school_id: number; metric_key: string; academic_year: number; value_num: number; source_id: number; level: SourceLevel; agreeing_sources: number };
type SchoolRow = {
  id: number; name_th: string; name_en: string | null; district: string | null; area_office: string | null;
  sector?: Sector; gender?: string | null; affiliation?: string | null; website?: string | null;
};
type RoundRow = Omit<AdmissionRound, "year" | "source"> & { school_id: number; academic_year: number; source_id: number };
type ProgramRow = Program & { school_id: number };
type Raw = { schools: SchoolRow[]; sources: Source[]; facts: Row[]; rounds?: RoundRow[]; programs?: ProgramRow[] };

export type SiteData = { schools: School[]; sources: Source[]; mode: "live" | "demo" | "empty"; error?: string };

/** Green = official, or 2+ sources agree. Blue = sent and signed by the school. Grey = one news source. */
export function markFor(level: SourceLevel, agreeing: number): Mark {
  if (level === "D_school_submitted") return "blue";
  if (level === "A_official" || agreeing >= 2) return "green";
  return "grey";
}
const FEE_KEYS: FeeKey[] = ["fee_m1_regular", "fee_m1_ep", "fee_m4_regular", "fee_m4_ep", "entry_m1_regular", "entry_m4_regular"];
const weaker = (a: Mark, b: Mark): Mark => (a === "grey" || b === "grey" ? "grey" : a === "blue" || b === "blue" ? "blue" : "green");

async function loadRaw(): Promise<Raw & { mode: SiteData["mode"]; error?: string }> {
  if (config.supabaseUrl && config.supabasePublicKey) {
    const db = createClient(config.supabaseUrl, config.supabasePublicKey, { auth: { persistSession: false } });
    const base = "id,name_th,name_en,district,area_office";
    const [s0, src, f, rd, pg] = await Promise.all([
      db.from("schools").select(base + ",sector,gender,affiliation,website").order("id"),
      db.from("site_sources").select("*"),
      db.from("site_facts").select("*"),
      db.from("site_admission_dates").select("*"),
      db.from("programs").select("school_id,level,kind,name_th").order("id"),
    ]);
    // Before 007_private_schools.sql is run the new columns and views do not exist yet: fall back quietly.
    const s = s0.error ? await db.from("schools").select(base).order("id") : s0;
    const err = s.error || src.error || f.error;
    if (err) return { schools: [], sources: [], facts: [], mode: "empty", error: err.message };
    return {
      schools: s.data as SchoolRow[], sources: src.data as Source[], facts: f.data as Row[],
      rounds: rd.error ? [] : (rd.data as RoundRow[]), programs: pg.error ? [] : (pg.data as ProgramRow[]), mode: "live",
    };
  }
  if (config.demo) {
    const d = (await import("./demo-data.json")).default as unknown as { schools: SchoolRow[]; sources: Omit<Source, "publisher" | "published_on" | "archive_url" | "has_saved_copy">[]; facts: Row[]; rounds?: RoundRow[]; programs?: ProgramRow[] };
    return { schools: d.schools, sources: d.sources.map((x) => ({ ...x, publisher: null, published_on: null, archive_url: null, has_saved_copy: true })), facts: d.facts, rounds: d.rounds, programs: d.programs, mode: "demo" };
  }
  return { schools: [], sources: [], facts: [], mode: "empty" };
}

function build(raw: Raw): School[] {
  const srcById = new Map(raw.sources.map((s) => [s.id, s]));
  const by = new Map<string, Fact>();
  for (const r of raw.facts) {
    const source = srcById.get(r.source_id);
    if (!source) continue;
    by.set(`${r.school_id}|${r.metric_key}|${r.academic_year}`, {
      value: Number(r.value_num), year: r.academic_year, agreeing: r.agreeing_sources,
      mark: markFor(r.level, r.agreeing_sources), source,
    });
  }
  const years = [...new Set(raw.facts.map((f) => f.academic_year))].sort((a, b) => b - a);
  // placeholders like "verify" in the seed data are not shown
  const clean = (v: string | null) => (v && !/verify/i.test(v) ? v : null);
  return raw.schools.map((s0) => {
    const s = { ...s0, district: clean(s0.district), area_office: clean(s0.area_office) };
    const get = (k: string, y: number) => by.get(`${s.id}|${k}|${y}`);
    const history: Ratio[] = [];
    for (const level of ["M1", "M4"] as Level[]) {
      const key = level.toLowerCase();
      for (const y of years) {
        const applicants = get(`${key}_applicants`, y), seats = get(`${key}_seats`, y);
        if (applicants && seats && seats.value > 0)
          history.push({ level, year: y, applicants, seats, ratio: applicants.value / seats.value, mark: weaker(applicants.mark, seats.mark) });
      }
    }
    const latest: School["latest"] = {};
    for (const r of history) if (!latest[r.level]) latest[r.level] = r; // years sorted newest first
    const pick = (k: string) => years.map((y) => get(k, y)).find(Boolean);
    const fees: School["fees"] = {};
    for (const k of FEE_KEYS) { const f = pick(k); if (f) fees[k] = f; }
    const rounds: AdmissionRound[] = (raw.rounds || [])
      .filter((r) => r.school_id === s.id && srcById.has(r.source_id))
      .map((r) => ({ year: r.academic_year, levels: r.levels, apply_open: r.apply_open, apply_close: r.apply_close, exam_date: r.exam_date,
        result_date: r.result_date, enrol_date: r.enrol_date, note: r.note, source: srcById.get(r.source_id)! }))
      .sort((a, b) => b.year - a.year);
    const programs = (raw.programs || []).filter((p) => p.school_id === s.id).map(({ level, kind, name_th }) => ({ level, kind, name_th }));
    return {
      ...s, sector: s.sector || "government", gender: s.gender ?? null, affiliation: s.affiliation ?? null, website: s.website ?? null,
      latest, history, uni: pick("uni_any_pct"), uniPublic: pick("uni_public_pct"), fees, rounds, programs,
    };
  });
}

const cached = unstable_cache(
  async () => {
    const raw = await loadRaw();
    return { schools: build(raw), sources: raw.sources, mode: raw.mode, error: raw.error } satisfies SiteData;
  },
  ["site-data-v2"],
  { revalidate: 600 },
);

export async function getSiteData(): Promise<SiteData> {
  try {
    const d = await cached();
    if (d.mode === "empty" && config.supabaseUrl) {
      const raw = await loadRaw();
      return { schools: build(raw), sources: raw.sources, mode: raw.mode, error: raw.error };
    }
    return d;
  } catch (e) {
    return { schools: [], sources: [], mode: "empty", error: String(e) };
  }
}

export async function getSchool(id: number) {
  const d = await getSiteData();
  return { data: d, school: d.schools.find((s) => s.id === id) };
}
