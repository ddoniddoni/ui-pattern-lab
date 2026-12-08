"use client";

import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LineChart, type ChartPoint } from "./component";

// 2026년 11월의 예시 지출. 11월 1일은 일요일이다.
const daily = [
  38400, 12500, 23800, 9600, 41200, 67300, 52800, 18900, 7400, 26100, 15800,
  33600, 72400, 48900, 21300, 11200, 0, 42300, 19700, 58600, 84900, 27400, 8800,
  16300, 96500, 22700, 61200, 45500, 30100, 14600,
];
const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
const ticks = new Set([0, 7, 14, 21, daily.length - 1]);
const points: ChartPoint[] = daily.map((value, i) => ({
  value,
  label: `11월 ${i + 1}일 ${weekdays[i % 7]}요일`,
  tick: ticks.has(i) ? `${i + 1}일` : undefined,
}));
const average = Math.round(
  daily.reduce((sum, value) => sum + value, 0) / daily.length,
);
const won = (value: number) => value.toLocaleString("ko-KR") + "원";

function compare(value: number) {
  if (value === 0) return { trend: "none", text: "지출이 없었어요" } as const;
  const gap = value - average;
  if (Math.abs(gap) < 1000)
    return { trend: "none", text: "하루 평균과 비슷해요" } as const;
  return gap > 0
    ? ({ trend: "up", text: `하루 평균보다 ${won(gap)} 더 썼어요` } as const)
    : ({
        trend: "down",
        text: `하루 평균보다 ${won(-gap)} 덜 썼어요`,
      } as const);
}

export default function LineChartDemo() {
  const [index, setIndex] = useState(daily.length - 1);
  const [tableOpen, setTableOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const point = points[index];
  const result = compare(point.value);
  const Icon =
    result.trend === "up"
      ? ArrowUp
      : result.trend === "down"
        ? ArrowDown
        : Minus;
  const total = daily
    .slice(0, index + 1)
    .reduce((sum, value) => sum + value, 0);

  useEffect(() => {
    // 표가 열려 있으면 차트에서 고른 날짜의 행이 보이도록 표 안쪽만 스크롤한다.
    const box = scroller.current;
    const row = box?.querySelector<HTMLElement>("tr[aria-current]");
    if (!tableOpen || !box || !row) return;
    const header = box.querySelector("thead")?.getBoundingClientRect().height;
    const outer = box.getBoundingClientRect();
    const inner = row.getBoundingClientRect();
    const above = inner.top - outer.top - (header ?? 0);
    const below = inner.bottom - outer.top - box.clientHeight;
    if (above < 0) box.scrollTop += above;
    else if (below > 0) box.scrollTop += Math.ceil(below);
  }, [index, tableOpen]);

  return (
    <section className="demo-surface spending-scene">
      <div className="spending-card">
        <h2>{point.label}</h2>
        <strong className="spending-amount">{won(point.value)}</strong>
        <p className="spending-compare" data-trend={result.trend}>
          <Icon size={16} strokeWidth={2.4} aria-hidden />
          {result.text}
        </p>
        <LineChart
          label="11월 일별 지출"
          points={points}
          index={index}
          onIndexChange={setIndex}
          formatValue={won}
          reference={{
            value: average,
            label: `하루 평균 ${won(average)}`,
          }}
        />
        <p className="spending-total">
          <span>11월 1일부터 누적</span>
          <b>{won(total)}</b>
        </p>
        <details
          className="spending-table"
          onToggle={(event) => setTableOpen(event.currentTarget.open)}
        >
          <summary>표로 보기</summary>
          <div
            ref={scroller}
            className="spending-table-scroll"
            role="region"
            aria-label="11월 일별 지출 표"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">날짜</th>
                  <th scope="col">지출</th>
                </tr>
              </thead>
              <tbody>
                {points.map((item, i) => (
                  <tr key={item.label} aria-current={i === index || undefined}>
                    <th scope="row">{item.label}</th>
                    <td>{won(item.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  );
}
