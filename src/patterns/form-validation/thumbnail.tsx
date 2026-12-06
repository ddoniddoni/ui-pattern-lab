import { MiniWindow } from "@/features/catalog/mini-window";
export default function Thumbnail() {
  return (
    <MiniWindow>
      <div className="mini-example">
        <div className="mini-trail">워크숍 참가 신청</div>
        <span>
          참가자 이름 <i>✓</i>
        </span>
        <em>! 이메일 주소 확인</em>
      </div>
    </MiniWindow>
  );
}
