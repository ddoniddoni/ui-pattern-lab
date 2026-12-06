import { MiniWindow } from "@/features/catalog/mini-window";

export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>인쇄 부수</b>
        <div className="mini-counter">
          <span>−</span>
          <strong>
            <i>3</i>
            <i>4</i>
          </strong>
          <em>+</em>
        </div>
      </div>
    </MiniWindow>
  );
}
