import type { Metadata } from "next";
import { FollowButton } from "@/components/Follow";
import { currentAcademicYear } from "@/lib/config";

export const metadata: Metadata = { title: "กำหนดการรับสมัคร ม.1 ม.4" };
export const revalidate = 3600;

export default function Dates() {
  const next = currentAcademicYear() + 1;
  return (
    <div className="wrap">
      <div className="title"><h1>กำหนดการรับสมัคร</h1>
        <p>โรงเรียนรัฐในกรุงเทพฯ สังกัด สพฐ. ใช้ปฏิทินรับสมัครเดียวกัน ยกเว้นบางโรงเรียน เช่น เตรียมอุดมศึกษา ที่จัดสอบเอง</p></div>
      <div className="alert">
        <div><b>ปีการศึกษา {next} ยังไม่ประกาศ</b><br />
          <span className="k" style={{ fontSize: 14 }}>สพฐ. มักประกาศช่วง ธ.ค.-ม.ค. โดยปกติรับสมัครห้องเรียนพิเศษช่วง ก.พ. และห้องเรียนปกติช่วงปลาย มี.ค.</span></div>
        <FollowButton />
      </div>
      <div className="card">
        <h2>เมื่อประกาศแล้ว เราจะแสดงที่นี่</h2>
        <p className="k" style={{ fontSize: 15 }}>วันรับสมัคร วันสอบ วันประกาศผล และวันมอบตัว ของ ม.1 และ ม.4 พร้อมลิงก์ประกาศต้นฉบับจากหน่วยงานราชการ</p>
      </div>
    </div>
  );
}
