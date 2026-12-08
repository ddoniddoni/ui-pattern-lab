import type { CSSProperties } from "react";

// 가운데가 높은 가격 분포. 손잡이 사이(30%에서 70%)에 드는 막대만 강조한다.
const bars = [
  { id: "b1", size: 24, on: false },
  { id: "b2", size: 40, on: false },
  { id: "b3", size: 58, on: false },
  { id: "b4", size: 76, on: true },
  { id: "b5", size: 100, on: true },
  { id: "b6", size: 88, on: true },
  { id: "b7", size: 64, on: true },
  { id: "b8", size: 46, on: false },
  { id: "b9", size: 30, on: false },
  { id: "b10", size: 18, on: false },
];

export default function RangeSliderScene() {
  return (
    <div className="mini-range">
      <b>1박 가격</b>
      <span className="mini-range-bars">
        {bars.map((bar) => (
          <i
            key={bar.id}
            data-in={bar.on || undefined}
            style={{ "--h": `${bar.size}%` } as CSSProperties}
          />
        ))}
      </span>
      <span className="mini-range-rail">
        <span className="mini-range-fill" />
        <i className="mini-range-low" />
        <i className="mini-range-high" />
      </span>
      <small>
        맞는 객실
        <strong>
          <span className="mini-range-all">12곳</span>
          <span className="mini-range-some">6곳</span>
        </strong>
      </small>
    </div>
  );
}
