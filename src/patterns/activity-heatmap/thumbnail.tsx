import type { CSSProperties } from "react";

// 한 줄이 한 주. 글자 하나가 하루의 색 단계다.
const levels = [
  "0122110",
  "0123210",
  "1234321",
  "0233420",
  "0122210",
  "1344431",
  "0234320",
  "0123310",
  "1244321",
  "0134420",
];
const selected = "w6d3";
const weeks = levels.map((days, week) => ({
  id: `w${week}`,
  week,
  days: [...days].map((level, day) => ({ id: `w${week}d${day}`, level })),
}));

export default function ActivityHeatmapScene() {
  return (
    <div className="mini-heatmap">
      <b>일별 주문</b>
      <span className="mini-heatmap-grid">
        {weeks.map((week) => (
          <span
            key={week.id}
            className="mini-heatmap-week"
            style={{ "--c": week.week } as CSSProperties}
          >
            {week.days.map((day) => (
              <i
                key={day.id}
                data-level={day.level}
                data-selected={day.id === selected || undefined}
              />
            ))}
          </span>
        ))}
      </span>
      <small className="mini-heatmap-tip">3월 14일 주문 12건</small>
    </div>
  );
}
