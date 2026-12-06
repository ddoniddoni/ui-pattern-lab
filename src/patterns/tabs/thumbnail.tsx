import { MiniWindow } from "@/features/catalog/mini-window";
export default function TabsScene() {
  return (
    <MiniWindow>
      <div className="mini-tabs">
        <b>개요</b>
        <span>활동</span>
        <span>파일</span>
      </div>
      <div className="mini-bars">
        {[38, 64, 47, 84, 60, 98, 78, 56].map((height, index) => (
          <i key={index} style={{ height: height + "%" }} />
        ))}
      </div>
    </MiniWindow>
  );
}
