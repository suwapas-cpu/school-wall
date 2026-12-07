import type { Level, SourceLevel } from "./types";

export const LV: Record<Level, string> = { M1: "ม.1", M4: "ม.4" };
export const SECTOR_TH = { government: "รัฐ", private: "เอกชน" } as const;
export const AFFIL_TH: Record<string, string> = { Catholic: "คาทอลิก", Christian: "คริสต์", "royal patronage": "ในพระบรมราชินูปถัมภ์" };
export const GENDER_TH: Record<string, string> = { boys: "ชาย", girls: "หญิง", mixed: "สหศึกษา" };
/** 63913 -> "63,913" ; 137700 -> "137,700" */
export const baht = (n: number) => `${nf(n)} บาท`;
export const nf = (n: number) => Math.round(n).toLocaleString("en-US");
export const ratioText = (r: number) => `1 : ${r.toFixed(1)}`;

const TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
/** "2026-12-01" -> "1 ธ.ค. 69" */
export function thDate(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(+d)) return "";
  return `${d.getUTCDate()} ${TH_MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear() + 543).slice(2)}`;
}

export const LEVEL_TH: Record<SourceLevel, string> = {
  A_official: "หน่วยงานราชการประกาศ",
  B_school_published: "จากรายงานของโรงเรียน",
  C_news: "รายงานโดยสื่อข่าว",
  D_school_submitted: "โรงเรียนส่งให้ School Wall ตรวจแล้ว",
};

/** Short publisher name from a source title like "ไทยรัฐ: 10 อันดับ..." */
export const sourceName = (s: { publisher: string | null; title: string }) => s.publisher || s.title.split(":")[0].trim();

/** 0 = this year, 1 = last year, 2+ = old */
export const ageOf = (year: number, current: number) => Math.max(0, current - year);
