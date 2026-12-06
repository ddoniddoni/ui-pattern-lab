import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <b>답사 기록 초안</b>
        <em>◌ 저장 중…</em>
      </div>
    </MiniWindow>
  );
}
