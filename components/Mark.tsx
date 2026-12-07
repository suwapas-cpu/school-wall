"use client";
import { useRef } from "react";
import type { Fact, Mark as M } from "@/lib/types";
import { LEVEL_TH, nf, sourceName, thDate } from "@/lib/format";

export const MARK_TH: Record<M, string> = {
  green: "ยืนยันแล้ว",
  blue: "โรงเรียนยืนยัน",
  grey: "แหล่งเดียว",
};
const MARK_LONG: Record<M, string> = {
  green: "มาจากหน่วยงานราชการ หรือมี 2 แหล่งที่ตัวเลขตรงกัน",
  blue: "โรงเรียนส่งเอกสารลงนามโดยผู้อำนวยการ และ School Wall ตรวจแล้ว",
  grey: "มาจากแหล่งเดียว (สื่อข่าว หรือเอกสารที่โรงเรียนเผยแพร่) เรากำลังหาแหล่งที่สองมายืนยัน",
};

export function Dot({ mark }: { mark: M }) {
  return <span className={`dot ${mark}`} aria-hidden="true">{mark === "green" ? "✓" : mark === "blue" ? "★" : ""}</span>;
}

/** Small source mark under a number. Tap to see where it came from. */
export function Mark({ mark, items, compact }: { mark: M; items: { label: string; fact: Fact; unit?: string }[]; compact?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  // one card per distinct source
  const bySource = new Map<number, { labels: string[]; fact: Fact }>();
  for (const it of items) {
    const v = `${it.label} ${it.unit === "%" ? it.fact.value + "%" : nf(it.fact.value)}`;
    const e = bySource.get(it.fact.source.id);
    if (e) e.labels.push(v); else bySource.set(it.fact.source.id, { labels: [v], fact: it.fact });
  }
  const first = items[0]?.fact.source;
  return (
    <>
      <button type="button" className="mark" onClick={() => ref.current?.showModal()} aria-haspopup="dialog">
        <Dot mark={mark} />
        {compact ? MARK_TH[mark] : `${MARK_TH[mark]} · ${first ? sourceName(first) : ""}`}
      </button>
      <dialog ref={ref} className="proof" onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <h2><Dot mark={mark} /> {MARK_TH[mark]}</h2>
        <p className="k" style={{ fontSize: 15 }}>{MARK_LONG[mark]}</p>
        {[...bySource.values()].map(({ labels, fact }) => (
          <dl key={fact.source.id}>
            <dt>ตัวเลข</dt><dd>{labels.join(" · ")} (ปีการศึกษา {fact.year})</dd>
            <dt>ที่มา</dt><dd>{fact.source.title}</dd>
            <dt>ประเภท</dt><dd>{LEVEL_TH[fact.source.level]}{fact.agreeing >= 2 ? ` · ${fact.agreeing} แหล่งตรงกัน` : ""}</dd>
            {fact.source.published_on && (<><dt>เผยแพร่</dt><dd>{thDate(fact.source.published_on)}</dd></>)}
            <dt>สำเนา</dt><dd>{fact.source.has_saved_copy ? `เราเก็บสำเนาไว้แล้ว เมื่อ ${thDate(fact.source.retrieved_at)}` : `บันทึกเมื่อ ${thDate(fact.source.retrieved_at)}`}</dd>
            {fact.source.url && (<><dt>ลิงก์</dt><dd><a href={fact.source.url} target="_blank" rel="noopener noreferrer">เปิดต้นฉบับ ↗</a>{fact.source.archive_url && <> · <a href={fact.source.archive_url} target="_blank" rel="noopener noreferrer">สำเนาออนไลน์ ↗</a></>}</dd></>)}
          </dl>
        ))}
        <p className="k">ถ้าพบว่าตัวเลขไม่ถูกต้อง แจ้งเราได้ที่หน้า <a href="/sources">ที่มาข้อมูล</a></p>
        <form method="dialog"><button className="btn sec full">ปิด</button></form>
      </dialog>
    </>
  );
}
