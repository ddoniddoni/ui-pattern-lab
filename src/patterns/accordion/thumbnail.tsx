import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>워크숍 안내</b>
        <span>
          준비물 <i>−</i>
        </span>
        <small>노트와 필기구</small>
        <span>
          오시는 길 <i>+</i>
        </span>
      </div>
    </MiniWindow>
  );
}
