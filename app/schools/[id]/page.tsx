import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSchool, getSiteData } from "@/lib/data";
import { currentAcademicYear } from "@/lib/config";
import { LV, ageOf, nf, ratioText } from "@/lib/format";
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
  return school ? { title: `โรงเรียน${school.name_th}`, description: `ข้อมูลโรงเรียน${school.name_th}: สอบเข้า ม.1 ม.4 ยากแค่ไหน และผลการเรียนต่อมหาวิทยาลัย พร้อมที่มาของทุกตัวเลข` } : {};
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

      <div className="two"><LevelCard s={s} level="M1" current={current} /><LevelCard s={s} level="M4" current={current} /></div>

      {rows.length > 0 && (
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

      <div className="card">
        <h2>กำหนดการรับสมัคร ปีการศึกษา {current + 1}</h2>
        <p className="k" style={{ fontSize: 15 }}>ยังไม่ประกาศ เปิดแจ้งเตือนไว้ เราจะส่งให้ทาง LINE ทันทีที่ประกาศ</p>
        <div style={{ marginTop: 10 }}><FollowButton /></div>
      </div>
      <Legend />
      <p className="hint">แสดงเฉพาะตัวเลขรวมของโรงเรียน ไม่มีชื่อหรือรูปนักเรียน</p>
    </div>
  );
}
