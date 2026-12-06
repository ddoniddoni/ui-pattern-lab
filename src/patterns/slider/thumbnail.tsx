import { MiniWindow } from "@/features/catalog/mini-window";

export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>글자 크기</b>
        <div className="mini-track">
          <i />
        </div>
        <div className="mini-scale">
          <small>16px</small>
          <small>40px</small>
        </div>
      </div>
    </MiniWindow>
  );
}
