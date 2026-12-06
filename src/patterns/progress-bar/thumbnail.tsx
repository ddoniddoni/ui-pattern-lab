import { MiniWindow } from "@/features/catalog/mini-window";

export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>엽서 인쇄</b>
        <div className="mini-progress">
          <i />
        </div>
        <small>인쇄 중</small>
      </div>
    </MiniWindow>
  );
}
