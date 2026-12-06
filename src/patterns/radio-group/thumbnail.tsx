import { MiniWindow } from "@/features/catalog/mini-window";

export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>제본 방식</b>
        <div className="mini-option">
          <i className="mini-radio" />
          중철 제본
        </div>
        <div className="mini-option">
          <i className="mini-radio" />
          무선 제본
        </div>
      </div>
    </MiniWindow>
  );
}
