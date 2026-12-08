import type { CSSProperties } from "react";

// 목표선 높이는 57%이고 넘은 막대에 빗금을 넣는다.
const bars = [
  { month: "6월", height: 55 },
  { month: "7월", height: 81, over: true },
  { month: "8월", height: 89, over: true },
  { month: "9월", height: 62, over: true },
  { month: "10월", height: 74, over: true, picked: true },
  { month: "11월", height: 40 },
  { month: "12월", height: 50 },
];

export default function BarChartScene() {
  return (
    <div className="mini-barchart">
      <strong>월별 예약</strong>
      <div className="mini-barchart-plot">
        <span className="mini-barchart-goal" />
        {bars.map((bar, index) => (
          <i
            key={bar.month}
            className={bar.picked ? "mini-barchart-pick" : undefined}
            data-over={bar.over || undefined}
            style={{ "--h": bar.height + "%", "--i": index } as CSSProperties}
          >
            {bar.picked && <b>52건</b>}
          </i>
        ))}
      </div>
    </div>
  );
}
