import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>노트 제목</b>
        <span>답사 기록 ▏</span>
        <small>2자 이상 입력</small>
      </div>
    </MiniWindow>
  );
}
