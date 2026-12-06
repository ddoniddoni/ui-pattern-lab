import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>작업 공간</b>
        <span>
          기록실 <i>⌄</i>
        </span>
        <em>✓ 열람실</em>
      </div>
    </MiniWindow>
  );
}
