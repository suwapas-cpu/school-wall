"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Level, School, Sector } from "@/lib/types";
import { LV } from "@/lib/format";
import { SchoolCard, hasData } from "./SchoolCard";

const KEY = "sw-pick";

export function HomeTool({ schools, current, hint, pick }: { schools: School[]; current: number; hint: string; pick?: number }) {
  const router = useRouter();
  const [level, setLevel] = useState<Level>("M4");
  const [sel, setSel] = useState<number[]>([]);
  const [q, setQ] = useState("");
  const [sector, setSector] = useState<Sector | "all">("all");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let saved: { level?: Level; sel?: number[] } = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
    const ids = new Set(schools.map((s) => s.id));
    let s = (saved.sel || []).filter((x) => ids.has(x));
    if (pick && ids.has(pick) && !s.includes(pick)) s = [pick, ...s].slice(0, 3);
    setSel(s);
    if (saved.level === "M1" || saved.level === "M4") setLevel(saved.level);
  }, [schools, pick]);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ level, sel })); } catch {} }, [level, sel]);

  const toggle = (id: number) => {
    setMsg("");
    setSel((cur) => cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 3 ? (setMsg("เลือกได้สูงสุด 3 โรงเรียน นำออกก่อน 1 แห่ง"), cur) : [...cur, id]);
  };
  const setSlot = (i: number, v: number) => {
    const next = [0, 1, 2].map((k) => (k === i ? v : sel[k])).filter(Boolean) as number[];
    setSel([...new Set(next)]);
  };
  const compare = () => sel.length >= 2 && router.push(`/compare?ids=${sel.join(",")}&level=${level}`);

  const sorted = useMemo(() => schools.slice().sort((a, b) => a.name_th.localeCompare(b.name_th, "th")), [schools]);
  const qq = q.trim().toLowerCase();
  const nPriv = schools.filter((s) => s.sector === "private").length;
  const list = schools.filter((s) => sector === "all" || s.sector === sector).filter((s) => !qq || s.name_th.includes(qq) || (s.name_en || "").toLowerCase().includes(qq) || (s.district || "").toLowerCase().includes(qq));
  // admission % first, then how hard to get in; private schools with a published fee after government ones
  const score = (s: School) => (s.uni ? 1000 + s.uni.value : 0) + (s.latest[level]?.ratio || 0);
  const has = list.filter((s) => hasData(s, level)).sort((a, b) => score(b) - score(a) || a.name_th.localeCompare(b.name_th, "th"));
  const no = list.filter((s) => !hasData(s, level));
  const sectorSeg = nPriv > 0 && (
    <div className="seg" role="group" aria-label="ประเภทโรงเรียน">
      {([["all", "ทั้งหมด"], ["government", "รัฐ"], ["private", "เอกชน"]] as const).map(([k, t]) =>
        <button key={k} type="button" aria-pressed={k === sector} onClick={() => setSector(k)}>{t}</button>)}
    </div>
  );
  const seg = (
    <div className="seg" role="group" aria-label="ระดับชั้น">
      {(["M1", "M4"] as Level[]).map((k) => <button key={k} type="button" aria-pressed={k === level} onClick={() => setLevel(k)}>{LV[k]}</button>)}
    </div>
  );
  const card = (s: School) => <SchoolCard key={s.id} s={s} level={level} current={current} on={sel.includes(s.id)} onToggle={() => toggle(s.id)} />;

  return (
    <>
      <div className="tool">
        <span className="lbl">ระดับชั้นที่จะสมัคร</span>{seg}
        <span className="lbl">โรงเรียนที่ต้องการเทียบ</span>
        <div className="slots">
          {[0, 1, 2].map((i) => (
            <label className="slot" key={i}><b>{i + 1}</b>
              <select value={sel[i] || ""} onChange={(e) => setSlot(i, +e.target.value)} aria-label={`โรงเรียนที่ ${i + 1}`}>
                <option value="">เลือกโรงเรียนที่ {i + 1}{i === 2 ? " (ไม่บังคับ)" : ""}</option>
                {sorted.map((s) => <option key={s.id} value={s.id}>{s.name_th}</option>)}
              </select>
            </label>
          ))}
        </div>
        <button className="btn pri full" disabled={sel.length < 2} onClick={compare}>เปรียบเทียบ</button>
        <p className="hint">{hint}</p>
      </div>

      <div className="help" id="list" style={{ scrollMarginTop: 130 }}>
        <h2>รายชื่อโรงเรียน ({schools.length} แห่ง)</h2>
        <p className="hint" style={{ margin: 0 }}>เรียงจากโรงเรียนที่เปิดเผยผลเรียนต่อมหาวิทยาลัยก่อน แล้วตามความยากในการสอบเข้า · ห้องเรียนปกติ · ปีล่าสุดที่มีข้อมูล{nPriv > 0 && " · โรงเรียนเอกชนแสดงค่าเรียนต่อปีแทน เพราะโรงเรียนเอกชนจัดสอบเอง ไม่มีตัวเลขผู้สมัครต่อที่นั่งจากหน่วยงานรัฐ"}</p>
      </div>
      <div className="tools">
        <input type="search" placeholder="ค้นหาชื่อโรงเรียน หรือเขต" value={q} onChange={(e) => setQ(e.target.value)} aria-label="ค้นหาโรงเรียน" />
        {seg}
        {sectorSeg}
      </div>
      {msg && <p className="na" role="status">{msg}</p>}
      <div className="grid">{has.length ? has.map(card) : <p className="na">{list.length ? `ยังไม่มีข้อมูล ${LV[level]} ที่ตรวจแล้ว` : "ไม่พบโรงเรียนที่ค้นหา"}</p>}</div>
      {no.length > 0 && (
        <details><summary>โรงเรียนที่ยังไม่มีข้อมูล {LV[level]} ({no.length} แห่ง)</summary><div className="grid">{no.map(card)}</div></details>
      )}
      {sel.length >= 2 && (
        <div className="bar"><div className="wrap"><span>เลือกไว้ {sel.length} โรงเรียน</span><button className="btn pri" onClick={compare}>เปรียบเทียบ</button></div></div>
      )}
    </>
  );
}
