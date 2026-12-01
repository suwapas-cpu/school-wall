import type { Metadata } from "next";
import Link from "next/link";
import { config, loginEnabled } from "@/lib/config";
import { getSession } from "@/lib/session";
import { getMember } from "@/lib/members";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "บัญชีของฉัน", robots: { index: false } };

export default async function Account({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const sp = await searchParams;
  const s = loginEnabled() ? await getSession() : null;
  const m = s ? await getMember(s.m).catch(() => null) : null;
  return (
    <div className="wrap">
      <div className="title"><h1>บัญชีของฉัน</h1></div>
      {sp.deleted && <p className="na" role="status">ลบบัญชีและประวัติการใช้งานของคุณแล้ว</p>}
      {!m ? (
        <div className="card">
          <p>ยังไม่ได้เข้าสู่ระบบ</p>
          {loginEnabled() && <a className="btn line" href="/api/auth/line/start?next=/account">เข้าสู่ระบบด้วย LINE</a>}
        </div>
      ) : (<>
        <div className="card">
          <h2>สวัสดี {m.display_name || "คุณผู้ปกครอง"}</h2>
          {config.paywall
            ? <p>เหลือสิทธิ์ฟรี {m.free_left} ครั้ง · สิทธิ์ที่ซื้อไว้ {m.credits} ครั้ง</p>
            : <p>ช่วงเปิดตัว เปรียบเทียบได้ฟรีไม่จำกัด</p>}
          <form action="/api/auth/logout" method="post"><button className="btn sec">ออกจากระบบ</button></form>
        </div>
        <div className="card">
          <h2>ลบบัญชี</h2>
          <p className="k" style={{ fontSize: 15 }}>ลบชื่อ LINE และประวัติการเปรียบเทียบของคุณออกจากระบบ สิทธิ์ที่เหลือจะหายไป</p>
          <form action="/api/account/delete" method="post"><button className="btn sec">ลบบัญชีของฉัน</button></form>
        </div>
      </>)}
      <p className="hint"><Link href="/privacy">นโยบายความเป็นส่วนตัว</Link></p>
    </div>
  );
}
