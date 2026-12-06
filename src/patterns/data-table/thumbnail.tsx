import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>소장 자료 ↓</b>
        <span>
          간판 자료집 <i>8</i>
        </span>
        <span>
          도시 자료집 <i>25</i>
        </span>
      </div>
    </MiniWindow>
  );
}
