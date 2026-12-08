import { Check } from "lucide-react";

const steps = [1, 2, 3, 4];

// 움직임이 없을 때는 1단계를 마치고 2단계 객실을 고르는 장면이 보인다.
export default function MultiStepFormScene() {
  return (
    <div className="mini-msf">
      <span className="mini-msf-steps">
        <i className="mini-msf-track">
          <i className="mini-msf-fill" />
        </i>
        {steps.map((step) => (
          <i key={step} className={`mini-msf-dot mini-msf-dot-${step}`}>
            {step}
          </i>
        ))}
      </span>
      <span className="mini-msf-stage">
        <span className="mini-msf-card mini-msf-card-1">
          <b>날짜와 인원</b>
          <em>12월 19일(토)</em>
          <em>어른 2명 어린이 1명</em>
        </span>
        <span className="mini-msf-card mini-msf-card-2">
          <b>객실</b>
          <em className="mini-msf-pick">숲속 별채</em>
          <em className="mini-msf-option">계곡 다락방</em>
        </span>
        <span className="mini-msf-card mini-msf-card-3">
          <b>예약자 정보</b>
          <em>김산들</em>
          <em>010-1234-5678</em>
        </span>
        <span className="mini-msf-card mini-msf-card-4">
          <b>확인</b>
          <em className="mini-msf-check">
            <Check />
            숲속 별채 2박
          </em>
          <em className="mini-msf-check">
            <Check />
            합계 450,000원
          </em>
        </span>
      </span>
      <span className="mini-msf-actions">
        <i>이전</i>
        <i className="mini-msf-next">다음</i>
      </span>
    </div>
  );
}
