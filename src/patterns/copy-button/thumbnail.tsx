import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>자료 번호</b>
        <span>ARCHIVE-042</span>
        <em>✓ 복사했습니다</em>
      </div>
    </MiniWindow>
  );
}
