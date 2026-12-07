"use client";
import Link from "next/link";
import type { Level, School } from "@/lib/types";
import { LV, SECTOR_TH, ageOf, nf, ratioText } from "@/lib/format";
import { Mark } from "./Mark";

export function RatioTile({ s, level, current }: { s: School; level: Level; current: number }) {
  const r = s.latest[level];
  return (
    <div className={r && ageOf(r.year, current) >= 2 ? "old" : ""}>
      <span className="k">สอบเข้า {LV[level]}</span>
      {r ? (<>
        <b>{ratioText(r.ratio)}</b>
        <span className="k">ปีการศึกษา {r.year}{ageOf(r.year, current) >= 2 && " · ข้อมูลเก่า"}</span>
      </>) : <span className="k" style={{ paddingTop: 4 }}>ยังไม่มีข้อมูล</span>}
    </div>
  );
}

/** Private schools: yearly fee for the cheapest regular track. */
export function FeeTile({ s, level }: { s: School; level: Level }) {
  const f = s.fees[level === "M1" ? "fee_m1_regular" : "fee_m4_regular"];
  return (
    <div>
      <span className="k">ค่าเรียน/ปี {LV[level]}</span>
      {f ? (<>
        <b>{nf(f.value)}</b>
        <span className="k">บาท · เริ่มต้น · ปี {f.year}</span>
      </>) : <span className="k" style={{ paddingTop: 4 }}>โรงเรียนยังไม่เปิดเผย</span>}
    </div>
  );
}

export const hasData = (s: School, level: Level) =>
  !!(s.uni || (s.sector === "private" ? s.fees[level === "M1" ? "fee_m1_regular" : "fee_m4_regular"] : s.latest[level]));

export function UniLine({ s }: { s: School }) {
  if (!s.uni) return <span className="k">ผลการเรียนต่อมหาวิทยาลัย: โรงเรียนยังไม่เปิดเผย</span>;
  return (
    <>
      เรียนต่อมหาวิทยาลัย <b>{s.uni.value}%</b> <span className="k">ม.6 ปีการศึกษา {s.uni.year}</span>
      <Mark mark={s.uni.mark} items={[{ label: "เรียนต่อมหาวิทยาลัย", fact: s.uni, unit: "%" }]} />
    </>
  );
}

export function SchoolCard({ s, level, current, on, onToggle }: { s: School; level: Level; current: number; on: boolean; onToggle: () => void }) {
  const priv = s.sector === "private";
  const r = priv ? undefined : s.latest[level];
  const fee = priv ? s.fees[level === "M1" ? "fee_m1_regular" : "fee_m4_regular"] : undefined;
  return (
    <div className={`sc${on ? " on" : ""}`}>
      <Link href={`/schools/${s.id}`}>
        <div className="nm">{s.name_th} <span className={`tag ${s.sector}`}>{SECTOR_TH[s.sector]}</span></div>
        <div className="en">{s.name_en}{s.district ? ` · ${s.district}` : ""}</div>
      </Link>
      <div className="un"><UniLine s={s} /></div>
      {priv
        ? <div className="st"><FeeTile s={s} level="M1" /><FeeTile s={s} level="M4" /></div>
        : <div className="st"><RatioTile s={s} level="M1" current={current} /><RatioTile s={s} level="M4" current={current} /></div>}
      {r && <div><Mark mark={r.mark} items={[{ label: "ผู้สมัคร", fact: r.applicants }, { label: "ที่นั่ง", fact: r.seats }]} /></div>}
      {fee && <div><Mark mark={fee.mark} items={[{ label: `ค่าเรียนต่อปี ${LV[level]}`, fact: fee, unit: " บาท" }]} /></div>}
      <div className="acts">
        <Link className="lk" href={`/schools/${s.id}`}>ดูรายละเอียด</Link>
        <button className="add" aria-pressed={on} onClick={onToggle}>{on ? "✓ เลือกแล้ว" : "+ เพิ่มเพื่อเทียบ"}</button>
      </div>
    </div>
  );
}
