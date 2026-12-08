import type { CSSProperties } from "react";

// 둘레가 100인 원에 조각을 백분율만큼 그리고 조각마다 1만큼 틈을 둔다.
const slices = [
  { name: "명함", percent: 38, color: "#2456a6", pick: true },
  { name: "전단지", percent: 23, color: "#d4661f" },
  { name: "스티커", percent: 15, color: "#24876a" },
  { name: "포스터", percent: 12, color: "#a83d8c" },
  { name: "책자", percent: 7, color: "#a8861a" },
  { name: "기타", percent: 5, color: "#7d8794" },
];
const starts = slices.map((_, index) =>
  slices.slice(0, index).reduce((sum, item) => sum + item.percent, 0),
);
const arcs = slices.map((slice, index) => ({
  ...slice,
  index,
  // 12시 방향에서 시작하도록 둘레의 4분의 1만큼 당긴다.
  offset: 25 - starts[index],
  dash: `${slice.percent - 1} ${101 - slice.percent}`,
}));

export default function DonutChartScene() {
  return (
    <div className="mini-donut">
      <strong>주문 종류</strong>
      <div className="mini-donut-body">
        <span className="mini-donut-ring">
          <svg viewBox="0 0 42 42">
            {arcs.map((arc) => (
              <circle
                key={arc.name}
                cx="21"
                cy="21"
                r="15.9155"
                strokeDashoffset={arc.offset}
                data-pick={arc.pick || undefined}
                style={
                  {
                    "--c": arc.color,
                    "--d": arc.dash,
                    "--i": arc.index,
                  } as CSSProperties
                }
              />
            ))}
          </svg>
          <span className="mini-donut-center">
            <b className="mini-donut-total">
              <small>합계</small>401건
            </b>
            <b className="mini-donut-pick">
              <small>명함</small>38%
            </b>
          </span>
        </span>
        <ul className="mini-donut-legend">
          {arcs.map((arc) => (
            <li
              key={arc.name}
              data-pick={arc.pick || undefined}
              style={{ "--c": arc.color } as CSSProperties}
            >
              {arc.name}
              <b>{arc.percent}%</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
