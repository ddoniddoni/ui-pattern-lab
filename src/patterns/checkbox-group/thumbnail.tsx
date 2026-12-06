import { MiniWindow } from "@/features/catalog/mini-window";

export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>함께 넣을 인쇄물</b>
        <div className="mini-option">
          <i>✓</i>엽서
        </div>
        <div className="mini-option">
          <i className="mini-check">✓</i>책갈피
        </div>
      </div>
    </MiniWindow>
  );
}
