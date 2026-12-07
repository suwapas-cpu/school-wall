import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSchool, getSiteData } from "@/lib/data";
import { currentAcademicYear } from "@/lib/config";
import { AFFIL_TH, GENDER_TH, LV, SECTOR_TH, ageOf, nf, ratioText, thDate } from "@/lib/format";
import type { Level, School } from "@/lib/types";
import { Mark } from "@/components/Mark";
import { FollowButton } from "@/components/Follow";
import { Legend } from "@/components/Legend";

export const revalidate = 600;

export async function generateStaticParams() {
  const d = await getSiteData();
  return d.schools.map((s) => ({ id: String(s.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { school } = await getSchool(Number((await params).id));
  return school ? { title: `โรงเรียน${school.name_th}`, description: `ข้อมูลโรงเรียน${school.name_th}: ${school.sector === "private" ? "ค่าเรียน กำหนดการรับสมัคร" : "สอบเข้า ม.1 ม.4 ยากแค่ไหน"} และผลการเรียนต่อมหาวิทยาลัย พร้อมที่มาของทุกตัวเลข` } : {};
}

function LevelCard({ s, level, current }: { s: School; level: Level; current: number }) {
  const r = s.latest[level];
  return (
    <div className="card">
      <span className="k">สอบเข้า {LV[level]} ห้องเรียนปกติ ยากแค่ไหน</span>
      {r ? (<div className={ageOf(r.year, current) >= 2 ? "old" : ""}>
        <div className="big">{ratioText(r.ratio)}</div>
        <span className="k">ผู้สมัครประมาณ {Math.round(r.ratio)} คน ต่อ 1 ที่นั่ง</span>
        <span className="k">ปีการศึกษา {r.year} · สมัคร {nf(r.applicants.value)} คน · รับ {nf(r.seats.value)} คน{ageOf(r.year, current) >= 2 && " · ข้อมูลเก่า ยังไม่พบข้อมูลใหม่กว่า"}</span>
        <Mark mark={r.mark} items={[{ label: "ผู้สมัคร", fact: r.applicants }, { label: "ที่นั่ง", fact: r.seats }]} />
      </div>) : <p className="na">ยังไม่มีข้อมูลที่ตรวจแล้ว</p>}
    </div>
  );
}

function FeeCard({ s, level }: { s: School; level: Level }) {
  const k = level === "M1" ? "m1" : "m4";
  const reg = s.fees[`fee_${k}_regular`], ep = s.fees[`fee_${k}_ep`], entry = s.fees[`entry_${k}_regular`];
  const items = [
    ...(reg ? [{ label: "หลักสูตรปกติ", fact: reg }] : []),
    ...(ep ? [{ label: "English Program", fact: ep }] : []),
    ...(entry ? [{ label: "ค่าแรกเข้า", fact: entry }] : []),
  ];
  return (
    <div className="card">
      <span className="k">ค่าเรียนต่อปี {LV[level]}</span>
      {reg || ep ? (<>
        {reg && <><div className="big">{nf(reg.value)} <small>บาท</small></div><span className="k">หลักสูตรปกติ เริ่มต้น · ปีการศึกษา {reg.year}</span></>}
        {ep && <span className="k">English Program {nf(ep.value)} บาท/ปี</span>}
        {entry && <span className="k">ค่าแรกเข้า (จ่ายครั้งเดียว) {nf(entry.value)} บาท</span>}
        <Mark mark={items[0].fact.mark} items={items} />
      </>) : <p className="na">โรงเรียนยังไม่เปิดเผยค่าเรียนบนเว็บไซต์ เราจะแสดงทันทีที่โรงเรียนเผยแพร่หรือส่งให้เรา</p>}
    </div>
  );
}

function RoundsCard({ s, current }: { s: School; current: number }) {
  const r = s.rounds.find((x) => x.year >= current + 1);
  const row = (t: string, a: string | null, b?: string | null) => a ? <tr><td>{t}</td><td>{thDate(a)}{b ? ` - ${thDate(b)}` : ""}</td></tr> : null;
  return (
    <div className="card">
      <h2>กำหนดการรับสมัคร ปีการศึกษา {current + 1}</h2>
      {r ? (<>
        <table><tbody>
          {row("เปิดรับสมัคร", r.apply_open, r.apply_close)}
          {row("วันสอบ", r.exam_date)}
          {row("ประกาศผล", r.result_date)}
          {row("มอบตัว", r.enrol_date)}
        </tbody></table>
        <p className="hint">โรงเรียนจัดสอบเอง{r.note ? ` · ${r.note}` : ""} · ที่มา: {r.source.publisher || r.source.title}{r.source.url && <> · <a href={r.source.url} target="_blank" rel="noopener noreferrer">ดูต้นฉบับ</a></>}</p>
      </>) : <p className="k" style={{ fontSize: 15 }}>ยังไม่พบกำหนดการที่โรงเรียนเผยแพร่ เปิดแจ้งเตือนไว้ เราจะส่งให้ทาง LINE เมื่อพบ</p>}
      <div style={{ marginTop: 10 }}><FollowButton /></div>
    </div>
  );
}

function ProgramsCard({ s }: { s: School }) {
  if (!s.programs.length) return null;
  const by = (lv: string) => s.programs.filter((p) => p.level === lv).map((p) => p.name_th);
  return (
    <div className="card">
      <h2>แผนการเรียนที่เปิดรับ</h2>
      {(["M1", "M4"] as Level[]).map((lv) => by(lv).length > 0 && <p key={lv}><b>{LV[lv]}</b> · {by(lv).join(" · ")}</p>)}
    </div>
  );
}

export default async function SchoolPage({ params }: { params: Promise<{ id: string }> }) {
  const { school: s } = await getSchool(Number((await params).id));
  if (!s) notFound();
  const current = currentAcademicYear();
  const rows = s.history.slice().sort((a, b) => a.level.localeCompare(b.level) || a.year - b.year);
  return (
    <div className="wrap">
      <Link className="back" href="/">‹ กลับหน้าเทียบโรงเรียน</Link>
      <div className="title" style={{ paddingTop: 10 }}>
        <h1>{s.name_th}</h1>
        <p>{s.name_en}{s.district ? ` · เขต ${s.district}` : ""}{s.area_office ? ` · ${s.area_office}` : ""}</p>
        <p><span className={`tag ${s.sector}`}>โรงเรียน{SECTOR_TH[s.sector]}</span>{s.affiliation && AFFIL_TH[s.affiliation] ? ` · ${AFFIL_TH[s.affiliation]}` : ""}{s.gender && GENDER_TH[s.gender] ? ` · รับนักเรียน${GENDER_TH[s.gender]} (ม.1-ม.4)` : ""}{s.website && <> · <a href={s.website} target="_blank" rel="noopener noreferrer">เว็บไซต์โรงเรียน</a></>}</p>
      </div>
      <Link className="add btn" style={{ marginTop: 10 }} href={`/?pick=${s.id}#list`}>+ เพิ่มเพื่อเทียบ</Link>

      <div className="card">
        <h2>ผลการเรียนต่อของนักเรียน ม.6</h2>
        {s.uni ? (<>
          <div className="big" style={{ marginTop: 10 }}>{s.uni.value}%</div>
          <span className="k">ได้เรียนต่อระดับมหาวิทยาลัย · ม.6 ปีการศึกษา {s.uni.year}{s.uniPublic ? ` · มหาวิทยาลัยรัฐ ${s.uniPublic.value}%` : ""}</span>
          <Mark mark={s.uni.mark} items={[{ label: "เรียนต่อมหาวิทยาลัย", fact: s.uni, unit: "%" }, ...(s.uniPublic ? [{ label: "มหาวิทยาลัยรัฐ", fact: s.uniPublic, unit: "%" }] : [])]} />
        </>) : <p className="na">โรงเรียนยังไม่เปิดเผยผลการเรียนต่อมหาวิทยาลัย เราจะแสดงทันทีที่โรงเรียนเผยแพร่หรือส่งเอกสารยืนยัน</p>}
      </div>

      {s.sector === "private" ? (<>
        <div className="two"><FeeCard s={s} level="M1" /><FeeCard s={s} level="M4" /></div>
        <ProgramsCard s={s} />
        <RoundsCard s={s} current={current} />
      </>) : <div className="two"><LevelCard s={s} level="M1" current={current} /><LevelCard s={s} level="M4" current={current} /></div>}

      {s.sector !== "private" && rows.length > 0 && (
        <div className="card">
          <h2>ย้อนหลัง</h2>
          <div className="scroll">
            <table>
              <thead><tr><th>ชั้น</th><th>ปี</th><th className="n">สมัคร</th><th className="n">รับ</th><th className="n">อัตรา</th><th>ที่มา</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.level + r.year}><td>{LV[r.level]}</td><td>{r.year}</td><td className="n">{nf(r.applicants.value)}</td><td className="n">{nf(r.seats.value)}</td><td className="n"><b>{ratioText(r.ratio)}</b></td>
                  <td><Mark compact mark={r.mark} items={[{ label: "ผู้สมัคร", fact: r.applicants }, { label: "ที่นั่ง", fact: r.seats }]} /></td></tr>
              ))}</tbody>
            </table>
          </div>
          {rows.some((r) => r.year <= 2565) && <p className="hint">ปี 2565 นับที่นั่งรวมทุกแผนการเรียน ส่วนปีหลังจากนั้นนับเฉพาะห้องเรียนปกติที่เปิดรับคนนอก จึงไม่ควรเทียบจำนวนที่นั่งข้ามปีกัน</p>}
        </div>
      )}

      {s.sector !== "private" && (
        <div className="card">
          <h2>กำหนดการรับสมัคร ปีการศึกษา {current + 1}</h2>
          <p className="k" style={{ fontSize: 15 }}>ยังไม่ประกาศ เปิดแจ้งเตือนไว้ เราจะส่งให้ทาง LINE ทันทีที่ประกาศ</p>
          <div style={{ marginTop: 10 }}><FollowButton /></div>
        </div>
      )}
      <Legend />
      <p className="hint">แสดงเฉพาะตัวเลขรวมของโรงเรียน ไม่มีชื่อหรือรูปนักเรียน</p>
    </div>
  );
}
