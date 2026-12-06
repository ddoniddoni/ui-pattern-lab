import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>자료집 표지</b>
        <span className="mini-drop">＋ 이미지 선택</span>
        <small>cover.png</small>
      </div>
    </MiniWindow>
  );
}
