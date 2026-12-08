import { ArrowDown, ArrowUp } from "lucide-react";

// 값, 변화, 추이 선을 기간 순서(오늘, 7일, 30일)대로 겹쳐 두고
// 선택 표시가 옮겨 갈 때 하나씩 보여 준다. 정지 화면은 7일이다.
export default function PeriodMetricsScene() {
  return (
    <div className="mini-pm">
      <b className="mini-pm-title">물안개 산장 예약</b>
      <span className="mini-pm-track">
        <i className="mini-pm-thumb" />
        <span>오늘</span>
        <span>7일</span>
        <span>30일</span>
      </span>
      <span className="mini-pm-cards">
        <span className="mini-pm-card">
          <small>예약 수</small>
          <span className="mini-pm-stack mini-pm-value">
            <i>10건</i>
            <i>82건</i>
            <i>296건</i>
          </span>
          <span className="mini-pm-stack">
            <em className="mini-pm-good">
              <ArrowUp />
              25%
            </em>
            <em className="mini-pm-good">
              <ArrowUp />
              11%
            </em>
            <em className="mini-pm-good">
              <ArrowUp />
              36%
            </em>
          </span>
          <svg viewBox="0 0 60 20" preserveAspectRatio="none" aria-hidden>
            <path d="M0,18 L12,18 L24,18 L36,2 L48,10 L60,10" />
            <path d="M0,10 L10,10 L20,6 L30,18 L40,2 L50,14 L60,18" />
            <path d="M0,16 L10,12 L20,14 L30,9 L40,10 L50,5 L60,7" />
          </svg>
        </span>
        <span className="mini-pm-card">
          <small>취소율</small>
          <span className="mini-pm-stack mini-pm-value">
            <i>10.0%</i>
            <i>3.7%</i>
            <i>7.1%</i>
          </span>
          <span className="mini-pm-stack">
            <em className="mini-pm-bad">
              <ArrowUp />
              새로
            </em>
            <em className="mini-pm-good">
              <ArrowDown />
              3.1%p
            </em>
            <em className="mini-pm-good">
              <ArrowDown />
              3.5%p
            </em>
          </span>
          <svg viewBox="0 0 60 20" preserveAspectRatio="none" aria-hidden>
            <path d="M0,18 L12,18 L24,18 L36,2 L48,18 L60,18" />
            <path d="M0,18 L10,4.7 L20,18 L30,18 L40,18 L50,3.4 L60,2" />
            <path d="M0,6 L10,14 L20,9 L30,16 L40,8 L50,13 L60,15" />
          </svg>
        </span>
      </span>
    </div>
  );
}
