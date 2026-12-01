import type { Metadata } from "next";
import { getSiteData } from "@/lib/data";
import { LEVEL_TH, thDate } from "@/lib/format";
import { Legend } from "@/components/Legend";
import { config } from "@/lib/config";

export const metadata: Metadata = { title: "ที่มาข้อมูล" };
export const revalidate = 600;

export default async function Sources() {
  const d = await getSiteData();
  // only sources behind at least one number on the site
  const used = new Set<number>();
  for (const s of d.schools) {
    for (const r of s.history) { used.add(r.applicants.source.id); used.add(r.seats.source.id); }
    if (s.uni) used.add(s.uni.source.id);
    if (s.uniPublic) used.add(s.uniPublic.source.id);
  }
  const list = d.sources.filter((s) => used.has(s.id)).sort((a, b) => a.level.localeCompare(b.level) || a.code.localeCompare(b.code, "en", { numeric: true }));
  return (
    <div className="wrap prose">
      <div className="title"><h1>ที่มาข้อมูล</h1><p>เราไม่เดาตัวเลข ถ้าหาไม่พบหรือยังตรวจไม่เสร็จ จะแสดงว่า &quot;ยังไม่มีข้อมูล&quot;</p></div>
      <h2>เราตรวจตัวเลขอย่างไร</h2>
      <ol>
        <li>ทุกตัวเลขผูกกับแหล่งที่มา และเราเก็บสำเนาของแหล่งนั้นไว้ แม้ต้นฉบับจะถูกลบภายหลัง</li>
        <li>ตรวจตัวเลขกับสำเนาต้นฉบับ แล้วทีมงานอนุมัติก่อนขึ้นเว็บ</li>
        <li>ถ้าสองแหล่งระดับเดียวกันให้ตัวเลขไม่ตรงกัน เราจะยังไม่แสดงจนกว่าจะหาแหล่งที่ชัดเจนกว่า</li>
        <li>เราไม่ใช้บล็อก กระทู้ หรือหน้าจัดอันดับที่ไม่บอกที่มาของตัวเลข</li>
      </ol>
      <Legend />
      <h2>แหล่งข้อมูลที่ใช้อยู่ ({list.length})</h2>
      {list.length === 0 && <p className="na">ยังไม่มีตัวเลขที่ผ่านการตรวจ</p>}
      {list.map((s) => (
        <div className="card" style={{ padding: 14 }} key={s.id}>
          <div>{s.title}</div>
          <span className="k">{LEVEL_TH[s.level]}{s.published_on ? ` · เผยแพร่ ${thDate(s.published_on)}` : ""} · บันทึกสำเนา {thDate(s.retrieved_at)}</span>
          {s.url && <a className="k" style={{ overflowWrap: "anywhere" }} href={s.url} target="_blank" rel="noopener noreferrer">{s.url} ↗</a>}
        </div>
      ))}
      <h2 id="schools">สำหรับโรงเรียน</h2>
      <p>โรงเรียนที่ต้องการส่งผลการเรียนต่อมหาวิทยาลัย หรือแจ้งแก้ไขตัวเลข ส่งหนังสือลงนามและประทับตราโดยผู้อำนวยการ หรืออีเมลจากที่อยู่อีเมลทางการของโรงเรียน
        {config.contactEmail ? <> มาที่ <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a></> : " มาที่ช่องทางติดต่อของเรา (เร็ว ๆ นี้)"} ตัวเลขเดิมจะยังแสดงพร้อมหมายเหตุ &quot;โรงเรียนขอให้ตรวจสอบ&quot; จนกว่าเราจะตรวจเอกสารเสร็จ</p>
    </div>
  );
}
