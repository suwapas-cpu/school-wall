import { Dot } from "./Mark";
export function Legend() {
  return (
    <div className="legend" aria-label="ความหมายของเครื่องหมาย">
      <span><Dot mark="green" /> ยืนยันแล้ว: ราชการประกาศ หรือ 2 แหล่งตรงกัน</span>
      <span><Dot mark="blue" /> โรงเรียนยืนยัน</span>
      <span><Dot mark="grey" /> แหล่งเดียว</span>
    </div>
  );
}
