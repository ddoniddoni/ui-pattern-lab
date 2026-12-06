import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>수집 노트</b>
        <small>첫 노트를 추가하세요</small>
        <em>＋ 샘플 추가</em>
      </div>
    </MiniWindow>
  );
}
