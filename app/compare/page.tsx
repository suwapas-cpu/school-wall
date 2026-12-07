import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSiteData } from "@/lib/data";
import { config, currentAcademicYear, loginEnabled } from "@/lib/config";
import { getSession } from "@/lib/session";
import { spendCompare } from "@/lib/members";
import { LV, ageOf, nf, ratioText } from "@/lib/format";
import type { Level, School } from "@/lib/types";
import { Mark } from "@/components/Mark";
import { Legend } from "@/components/Legend";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ผลการเปรียบเทียบ", robots: { index: false } };

function Gate({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="wrap">
      <Link className="back" href="/">‹ กลับไปเลือกโรงเรียน</Link>
      <div className="sheet"><h2 style={{ fontSize: 22, marginBottom: 6 }}>{title}</h2>{children}</div>
    </div>
  );
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string; level?: string }> }) {
  const sp = await searchParams;
  const data = await getSiteData();
  const ids = [...new Set((sp.ids || "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 3);
  const ss = ids.map((id) => data.schools.find((s) => s.id === id)).filter(Boolean) as School[];
  if (ss.length < 2) redirect("/");
  const here = `/compare?ids=${ss.map((s) => s.id).join(",")}${sp.level ? `&level=${sp.level === "M1" ? "M1" : "M4"}` : ""}`;

  let left = "";
  if (loginEnabled()) {
    const session = await getSession();
    if (!session)
      return (
        <Gate title="เข้าสู่ระบบด้วย LINE">
          <p>เข้าสู่ระบบครั้งเดียว ใช้เปรียบเทียบ{config.paywall ? `ฟรี ${config.freeCompares} ครั้ง` : "ได้ฟรี"} ไม่ต้องกรอกข้อมูลเพิ่ม</p>
          <a className="btn line full" href={`/api/auth/line/start?next=${encodeURIComponent(here)}`}>ดำเนินการต่อด้วย LINE</a>
          <p className="hint">เราใช้แค่ชื่อที่แสดงใน LINE เพื่อนับสิทธิ์การใช้งาน อ่าน<Link href="/privacy">นโยบายความเป็นส่วนตัว</Link></p>
        </Gate>
      );
    let r;
    try {
      r = await spendCompare(session.m, ss.map((s) => s.id));
    } catch (e) {
      console.error("use_compare failed", e);
      return <Gate title="ขออภัย ระบบขัดข้อง"><p>ลองใหม่อีกครั้งในอีกสักครู่</p><Link className="btn pri full" href={here}>ลองอีกครั้ง</Link></Gate>;
    }
    if (!r.ok)
      return (
        <Gate title={`ใช้สิทธิ์ฟรีครบ ${config.freeCompares} ครั้งแล้ว`}>
          <p>ซื้อสิทธิ์เพิ่มเพื่อเปรียบเทียบต่อ</p>
          <div className="price"><div><b>{config.creditPack.credits} ครั้ง</b><span className="k">ไม่มีวันหมดอายุ</span></div><b>{config.creditPack.priceThb} บาท</b></div>
          <span className="btn pri full" aria-disabled="true">ชำระผ่านพร้อมเพย์ (เร็ว ๆ นี้)</span>
          <p className="hint">ระบบชำระเงินกำลังจะเปิดให้ใช้ เปรียบเทียบโรงเรียนเดิมซ้ำภายใน 24 ชั่วโมงไม่เสียสิทธิ์</p>
        </Gate>
      );
    if (config.paywall) left = r.free_left > 0 ? `เหลือสิทธิ์ฟรีอีก ${r.free_left} ครั้ง` : `เหลือสิทธิ์อีก ${r.credits} ครั้ง`;
    else left = "ช่วงเปิดตัว เปรียบเทียบได้ฟรีไม่จำกัด";
  }

  const current = currentAcademicYear();
  const hardest = (l: Level) => {
    const v = ss.map((s) => s.latest[l]?.ratio ?? -1);
    return v.filter((x) => x >= 0).length > 1 ? v.indexOf(Math.max(...v)) : -1;
  };
  const lv = (s: School, i: number, l: Level) => {
    if (s.sector === "private") {
      const f = s.fees[l === "M1" ? "fee_m1_regular" : "fee_m4_regular"];
      const ep = s.fees[l === "M1" ? "fee_m1_ep" : "fee_m4_ep"];
      return (
        <div>
          <span className="k">ค่าเรียนต่อปี {LV[l]} (เอกชน)</span>
          {f ? (<>
            <div className="rt">{nf(f.value)}</div>
            <span className="k">บาท · หลักสูตรปกติ เริ่มต้น · ปี {f.year}{ep ? ` · EP ${nf(ep.value)}` : ""}</span>
            <Mark compact mark={f.mark} items={[{ label: "หลักสูตรปกติ", fact: f }, ...(ep ? [{ label: "English Program", fact: ep }] : [])]} />
          </>) : <span className="k">โรงเรียนยังไม่เปิดเผย</span>}
        </div>
      );
    }
    const r = s.latest[l];
    return (
      <div className={r && ageOf(r.year, current) >= 2 ? "old" : ""}>
        <span className="k">สอบเข้า {LV[l]} ยากแค่ไหน</span>
        {r ? (<>
          <div className="rt">{ratioText(r.ratio)}</div>
          <span className="k">สมัคร {nf(r.applicants.value)} · รับ {nf(r.seats.value)} · ปี {r.year}</span>
          <Mark compact mark={r.mark} items={[{ label: "ผู้สมัคร", fact: r.applicants }, { label: "ที่นั่ง", fact: r.seats }]} />
          {i === hardest(l) && <><br /><span className="top">สอบเข้ายากที่สุด</span></>}
        </>) : <span className="k">ยังไม่มีข้อมูล</span>}
      </div>
    );
  };
  const order: Level[] = sp.level === "M1" ? ["M1", "M4"] : ["M4", "M1"];
  return (
    <div className="wrap">
      <Link className="back" href="/">‹ เลือกโรงเรียนใหม่</Link>
      <div className="title" style={{ paddingTop: 10 }}><h1>ผลการเปรียบเทียบ</h1></div>
      <div className="ccw">
        <div className="cc" style={{ gridTemplateColumns: `repeat(${ss.length},minmax(var(--ccmin,9.5em),1fr))` }}>
          {ss.map((s, i) => (
            <div className="ccard" key={s.id}>
              <div><Link href={`/schools/${s.id}`}>{s.name_th}</Link></div>
              <div>
                <span className="k">เรียนต่อมหาวิทยาลัย</span>
                {s.uni ? (<><div className="rt">{s.uni.value}%</div><span className="k">ม.6 ปี {s.uni.year}</span>
                  <Mark compact mark={s.uni.mark} items={[{ label: "เรียนต่อมหาวิทยาลัย", fact: s.uni, unit: "%" }]} /></>)
                  : <span className="k">โรงเรียนยังไม่เปิดเผย</span>}
              </div>
              {lv(s, i, order[0])}
              {lv(s, i, order[1])}
            </div>
          ))}
        </div>
      </div>
      {left && <p className="hint">{left}</p>}
      <Legend />
      <p className="hint">&quot;สอบเข้ายากแค่ไหน&quot; คือจำนวนผู้สมัครต่อ 1 ที่นั่ง ห้องเรียนปกติ บอกความนิยม ไม่ได้บอกคุณภาพการสอน{ss.some((s) => s.sector === "private") && " · โรงเรียนเอกชนจัดสอบเอง จึงแสดงค่าเรียนต่อปีแทน"}</p>
    </div>
  );
}
