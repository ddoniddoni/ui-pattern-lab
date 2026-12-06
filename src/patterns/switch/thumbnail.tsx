import { MiniWindow } from "@/features/catalog/mini-window";

export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>엽서 미리보기</b>
        <div className="mini-toggle">
          재단선 표시
          <i />
        </div>
      </div>
    </MiniWindow>
  );
}
