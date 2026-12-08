"use client";

import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { useState } from "react";
import { BarChart, type ChartBar } from "./component";

// 물안개 산장의 2026년 월별 예약 수 예제. 2월은 정비 기간이라 문을 닫았다.
const counts = [31, 0, 42, 36, 48, 39, 57, 63, 44, 52, 28, 35];
const goal = 40;
const notes = new Map([["2월", "정비 기간이라 쉬었어요"]]);
const bars: ChartBar[] = counts.map((value, i) => ({
  label: `${i + 1}월`,
  short: String(i + 1),
  value,
}));
const total = counts.reduce((sum, value) => sum + value, 0);
const overCount = counts.filter((value) => value >= goal).length;
const booking = (value: number) => `예약 ${value.toLocaleString("ko-KR")}건`;

function changeOf(index: number) {
  if (index === 0)
    return { trend: "none", text: "비교할 지난달 자료가 없어요" } as const;
  const gap = counts[index] - counts[index - 1];
  if (gap === 0) return { trend: "none", text: "지난달과 같아요" } as const;
  return gap > 0
    ? ({ trend: "up", text: `지난달보다 ${gap}건 늘었어요` } as const)
    : ({ trend: "down", text: `지난달보다 ${-gap}건 줄었어요` } as const);
}

function goalText(bar: ChartBar) {
  const note = notes.get(bar.label);
  if (note) return note;
  const gap = bar.value - goal;
  if (gap === 0) return "목표를 딱 채웠어요";
  return gap > 0 ? `목표보다 ${gap}건 많아요` : `목표까지 ${-gap}건 모자라요`;
}

const icons = { up: ArrowUp, down: ArrowDown, none: Minus };

export default function BarChartDemo() {
  const [selected, setSelected] = useState(bars.length - 1);
  const bar = bars[selected];
  const change = changeOf(selected);
  const Icon = icons[change.trend];

  return (
    <section className="demo-surface bar-scene">
      <div className="bar-card">
        <p className="bar-eyebrow">물안개 산장 2026년</p>
        <h2>월별 예약 수</h2>
        <div className="bar-info" role="status">
          <p className="bar-info-month">2026년 {bar.label}</p>
          <strong className="bar-info-value">{booking(bar.value)}</strong>
          <p className="bar-info-change" data-trend={change.trend}>
            <Icon size={16} strokeWidth={2.4} aria-hidden />
            {change.text}
          </p>
          <p className="bar-info-goal">{goalText(bar)}</p>
        </div>
        <BarChart
          label="2026년 월별 예약 수"
          bars={bars}
          selected={selected}
          onSelect={setSelected}
          formatValue={booking}
          goal={{ value: goal, label: `월 목표 ${goal}건` }}
        />
        <dl className="bar-summary">
          <div>
            <dt>한 해 예약</dt>
            <dd>{total.toLocaleString("ko-KR")}건</dd>
          </div>
          <div>
            <dt>목표를 넘은 달</dt>
            <dd>{overCount}개월</dd>
          </div>
        </dl>
        <details className="bar-table">
          <summary>표로 보기</summary>
          <table>
            <caption>2026년 월별 예약 수, 월 목표 {goal}건</caption>
            <thead>
              <tr>
                <th scope="col">월</th>
                <th scope="col">예약</th>
                <th scope="col">목표</th>
              </tr>
            </thead>
            <tbody>
              {bars.map((item, i) => (
                <tr key={item.label} aria-current={i === selected || undefined}>
                  <th scope="row">{item.label}</th>
                  <td>{item.value}건</td>
                  <td>{item.value >= goal ? "넘음" : "못 미침"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <small className="bar-note">예제라서 실제 예약 자료가 아니에요.</small>
      </div>
    </section>
  );
}
