import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>기록 목록</b>
        <small>6–10 / 30</small>
        <div className="mini-pills">
          <span>1</span>
          <em>2</em>
          <span>3</span>
        </div>
      </div>
    </MiniWindow>
  );
}
