import { HomeTool } from "@/components/HomeTool";
import { FollowButton } from "@/components/Follow";
import { Legend } from "@/components/Legend";
import { config, currentAcademicYear, loginEnabled } from "@/lib/config";
import { getSiteData } from "@/lib/data";
import Link from "next/link";

export const revalidate = 600;

export default async function Home({ searchParams }: { searchParams: Promise<{ pick?: string; login?: string }> }) {
  const sp = await searchParams;
  const data = await getSiteData();
  const current = currentAcademicYear();
  const hint = !loginEnabled()
    ? "เปรียบเทียบได้ฟรี"
    : config.paywall
      ? `เข้าสู่ระบบด้วย LINE ใช้ฟรี ${config.freeCompares} ครั้ง`
      : "เข้าสู่ระบบด้วย LINE แล้วเปรียบเทียบได้ฟรี";
  return (
    <div className="wrap">
      <div className="title">
        <h1>เทียบโรงเรียนรัฐและเอกชน กทม. ก่อนสอบเข้า ม.1 และ ม.4</h1>
        <p>เลือกโรงเรียนที่สนใจ 2-3 แห่ง แล้วกด &quot;เปรียบเทียบ&quot; ดูผลการเรียนต่อมหาวิทยาลัย และสอบเข้ายากแค่ไหน ในหน้าเดียว</p>
      </div>
      {sp.login === "failed" && <p className="na" role="alert">เข้าสู่ระบบด้วย LINE ไม่สำเร็จ ลองอีกครั้งได้เลย</p>}
      {data.schools.length === 0 ? (
        <p className="na">กำลังเตรียมข้อมูลโรงเรียน กลับมาดูอีกครั้งเร็ว ๆ นี้</p>
      ) : (
        <HomeTool schools={data.schools} current={current} hint={hint} pick={Number(sp.pick) || undefined} />
      )}

      <div className="alert">
        <div><b>กำหนดการรับสมัคร ปีการศึกษา {current + 1} ยังไม่ประกาศ</b><br />
          <span className="k" style={{ fontSize: 14 }}>สพฐ. มักประกาศช่วง ธ.ค.-ม.ค. <Link href="/dates">ดูรายละเอียด</Link></span></div>
        <FollowButton />
      </div>

      <div className="help" id="how">
        <h2>School Wall ช่วยให้คุณ:</h2>
        <ul>
          <li>เห็นว่ารุ่นพี่จบไปแล้ว ได้เรียนต่อมหาวิทยาลัยกี่เปอร์เซ็นต์ (เฉพาะโรงเรียนที่เปิดเผยข้อมูล)</li>
          <li>รู้ว่าโรงเรียนที่หมายตาไว้ สอบเข้ายากแค่ไหน มีคนสมัครกี่คนต่อ 1 ที่นั่ง</li>
          <li>เทียบค่าเรียนต่อปีของโรงเรียนเอกชน จากเอกสารที่โรงเรียนเผยแพร่เอง</li>
          <li>ไม่พลาดวันรับสมัคร เพราะเราแจ้งเตือนทาง LINE ให้</li>
        </ul>
        <h2>&quot;สอบเข้ายากแค่ไหน&quot; ดูจากอะไร?</h2>
        <p>ดูจากจำนวนคนที่สมัคร เทียบกับจำนวนที่นั่งที่โรงเรียนรับ ยิ่งตัวเลขหลังสูง ยิ่งสอบเข้ายาก ตัวเลขนี้บอกว่าโรงเรียนเป็นที่นิยมแค่ไหน ไม่ได้บอกคุณภาพการสอน</p>
        <div className="ex"><b>ตัวอย่าง</b> มีผู้สมัคร 907 คน โรงเรียนรับ 90 คน<br />907 ÷ 90 = <b>1 : 10.1</b> แปลว่า ผู้สมัครประมาณ 10 คน จะได้ที่นั่ง 1 ที่</div>
        <h2>โรงเรียนเอกชนแสดงข้อมูลอะไร?</h2>
        <p>โรงเรียนเอกชนจัดสอบเข้าเอง จึงไม่มีตัวเลขผู้สมัครต่อที่นั่งจากหน่วยงานรัฐ เราแสดงค่าเรียนต่อปี (หลักสูตรปกติที่ถูกที่สุด และ English Program) แผนการเรียน และวันรับสมัคร จากเอกสารที่โรงเรียนเผยแพร่เอง โรงเรียนที่ยังไม่เปิดเผยค่าเรียนจะขึ้นว่า &quot;ยังไม่เปิดเผย&quot;</p>
        <h2>ทำไมบางโรงเรียนไม่มีข้อมูลการเรียนต่อมหาวิทยาลัย?</h2>
        <p>ไม่มีหน่วยงานกลางที่เปิดเผยผลการสอบเข้ามหาวิทยาลัยแยกตามโรงเรียน เราจึงแสดงเฉพาะโรงเรียนที่เผยแพร่รายงานเอง หรือส่งเอกสารยืนยันให้เรา โรงเรียนอื่นจะขึ้นว่า &quot;ยังไม่เปิดเผย&quot;</p>
        <h2>เชื่อตัวเลขได้แค่ไหน?</h2>
        <p>ทุกตัวเลขมีเครื่องหมายบอกที่มา กดที่เครื่องหมายเพื่อดูต้นฉบับได้ทุกจุด เราแสดงเฉพาะตัวเลขที่ตรวจกับต้นฉบับแล้ว และแสดงเฉพาะตัวเลขรวมของโรงเรียน ไม่มีชื่อหรือรูปนักเรียน <Link href="/sources">ดูแหล่งข้อมูลทั้งหมด</Link></p>
        <Legend />
      </div>
    </div>
  );
}
