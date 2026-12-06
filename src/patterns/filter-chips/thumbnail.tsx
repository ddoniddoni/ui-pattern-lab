import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>자료 조건</b>
        <div className="mini-pills">
          <em>✓ 인쇄</em>
          <em>공개</em>
        </div>
        <small>검색 결과 1건</small>
      </div>
    </MiniWindow>
  );
}
