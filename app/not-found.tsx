import Link from "next/link";
export default function NotFound() {
  return <div className="wrap"><div className="title"><h1>ไม่พบหน้านี้</h1><p><Link href="/">กลับหน้าแรก</Link></p></div></div>;
}
