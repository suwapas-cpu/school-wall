import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import "./globals.css";
import { LogoMark } from "@/components/Logo";
import { config, loginEnabled } from "@/lib/config";
import { getSession } from "@/lib/session";

const thai = IBM_Plex_Sans_Thai({ subsets: ["thai", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-thai", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: "School Wall | เทียบโรงเรียนรัฐ กทม. ก่อนสอบเข้า ม.1 ม.4", template: "%s | School Wall" },
  description: "เทียบโรงเรียนรัฐในกรุงเทพฯ ดูว่าสอบเข้ายากแค่ไหน และผลการเรียนต่อมหาวิทยาลัย ทุกตัวเลขมีที่มาให้ตรวจสอบ",
  openGraph: { siteName: "School Wall", locale: "th_TH", type: "website" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F0EEE9" }, { media: "(prefers-color-scheme: dark)", color: "#0E1A30" }] };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = loginEnabled() ? await getSession() : null;
  return (
    <html lang="th" className={thai.variable}>
      <body>
        <header className="site-head">
          <div className="wrap">
            <Link className="logo" href="/" aria-label="School Wall หน้าแรก"><LogoMark />School Wall</Link>
            <nav className="site-nav" aria-label="เมนูหลัก">
              <Link href="/">เทียบโรงเรียน</Link>
              <Link href="/#list">รายชื่อโรงเรียน</Link>
              <Link href="/dates">กำหนดการรับสมัคร</Link>
              <Link href="/sources">ที่มาข้อมูล</Link>
            </nav>
            {loginEnabled() && (session
              ? <Link className="acct" href="/account">บัญชีของฉัน</Link>
              : <a className="acct" href="/api/auth/line/start?next=/">เข้าสู่ระบบด้วย LINE</a>)}
          </div>
        </header>
        {config.demo && <div className="banner"><div className="wrap">ข้อมูลตัวอย่างสำหรับทดสอบเท่านั้น ตัวเลขยังไม่ผ่านการตรวจ</div></div>}
        <main>{children}</main>
        <footer className="site-foot">
          <div className="wrap">
            <div className="cols">
              <div><b>School Wall</b><Link href="/">เทียบโรงเรียน</Link><Link href="/#list">รายชื่อโรงเรียน</Link><Link href="/dates">กำหนดการรับสมัคร</Link></div>
              <div><b>ข้อมูล</b><Link href="/sources">ที่มาข้อมูล</Link><Link href="/#how">อัตราการแข่งขันคืออะไร</Link><Link href="/privacy">นโยบายความเป็นส่วนตัว</Link></div>
              <div><b>สำหรับโรงเรียน</b><Link href="/sources#schools">ส่งข้อมูลผลการศึกษาต่อ</Link><Link href="/sources#schools">แจ้งแก้ไขข้อมูล</Link></div>
            </div>
            แสดงเฉพาะตัวเลขรวมของโรงเรียน ไม่มีชื่อหรือรูปนักเรียน<br />
            © 2569 Lighthous · School Wall
          </div>
        </footer>
      </body>
    </html>
  );
}
