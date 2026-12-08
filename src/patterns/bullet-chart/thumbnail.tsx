import type { CSSProperties } from "react";

// 값은 막대 끝을 기준으로 한 백분율이다. 막대가 구간 띠 위로 자라 목표 눈금 근처에서 멈춘다.
const rows = [
  { name: "매출", value: 72, target: 83, bands: [58, 75], text: "86%" },
  { name: "객실", value: 62, target: 80, bands: [65, 80], text: "77%" },
  {
    name: "재방문",
    value: 80,
    target: 73,
    bands: [40, 67],
    text: "+9%",
    over: true,
  },
];

export default function BulletChartScene() {
  return (
    <div className="mini-bullet">
      <strong>12월 목표</strong>
      {rows.map((row, index) => (
        <span
          key={row.name}
          className="mini-bullet-row"
          data-over={row.over || undefined}
          style={
            {
              "--v": row.value + "%",
              "--t": row.target + "%",
              "--a": row.bands[0] + "%",
              "--b": row.bands[1] + "%",
              "--i": index,
            } as CSSProperties
          }
        >
          <b>{row.name}</b>
          <span className="mini-bullet-track">
            <i className="mini-bullet-bar" />
            <i className="mini-bullet-target" />
          </span>
          <em>{row.text}</em>
        </span>
      ))}
    </div>
  );
}
