"use client";

import { useState } from "react";
import { ActivityHeatmap, type ActivityDay } from "./component";
import {
  dayName,
  shortDate,
  toDay,
  toIso,
  weekdayOf,
} from "./heatmap-calendar";

// 기준일을 고정해 서버와 브라우저가 같은 1년을 그린다.
const today = "2026-12-08";
const year = 2026;
const levels = [1, 5, 10, 16];
// 1월부터 12월까지 평일 하루 평균 주문. 졸업과 입학, 연말 달력 철에 바쁘다.
const monthBase = [6, 12, 11, 7, 7, 5, 4, 4, 6, 7, 10, 13];
// 일요일부터 토요일까지. 월요일은 주말에 밀린 주문이 몰린다.
const weekdayFactor = [0.35, 1.2, 1, 1, 1, 1.05, 0.55];
// 성수기에는 일요일에도 문을 연다.
const busyMonths = new Set([2, 3, 11, 12]);
// 공휴일과 여름 휴가에는 문을 닫는다.
const closed = new Set([
  "2025-12-25",
  "2026-01-01",
  "2026-02-16",
  "2026-02-17",
  "2026-02-18",
  "2026-03-02",
  "2026-05-05",
  "2026-05-25",
  "2026-06-03",
  "2026-08-03",
  "2026-08-04",
  "2026-08-05",
  "2026-08-06",
  "2026-08-07",
  "2026-08-17",
  "2026-09-24",
  "2026-09-25",
  "2026-10-05",
  "2026-10-09",
]);

// 고정된 씨앗값으로 매번 같은 순서의 난수를 만든다(mulberry32).
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const random = seeded(20261208);

function ordersOn(date: string, weekday: number) {
  const noise = random();
  const month = Number(date.slice(5, 7));
  if (closed.has(date)) return 0;
  if (weekday === 0 && !busyMonths.has(month)) return 0;
  const expected = monthBase[month - 1] * weekdayFactor[weekday];
  return Math.max(1, Math.round(expected * (0.45 + noise * 1.1)));
}

const lastDay = toDay(today);
const days: ActivityDay[] = Array.from({ length: 365 }, (_, offset) => {
  const day = lastDay - 364 + offset;
  const date = toIso(day);
  return { date, count: ordersOn(date, weekdayOf(day)) };
});

const total = days.reduce((sum, day) => sum + day.count, 0);
const busiest = days.reduce((best, day) =>
  day.count > best.count ? day : best,
);

function longestStreak(list: readonly ActivityDay[]) {
  let best = { length: 0, end: 0 };
  let run = 0;
  list.forEach((day, position) => {
    run = day.count > 0 ? run + 1 : 0;
    if (run > best.length) best = { length: run, end: position };
  });
  return {
    length: best.length,
    from: list[best.end - best.length + 1].date,
    to: list[best.end].date,
  };
}

const streak = longestStreak(days);

function monthlyTotals(list: readonly ActivityDay[]) {
  const months = new Map<string, { orders: number; open: number }>();
  for (const { date, count } of list) {
    const key = date.slice(0, 7);
    const month = months.get(key) ?? { orders: 0, open: 0 };
    months.set(key, {
      orders: month.orders + count,
      open: month.open + (count > 0 ? 1 : 0),
    });
  }
  return [...months].map(([key, month]) => ({
    key,
    label: `${key.slice(0, 4)}년 ${Number(key.slice(5))}월`,
    ...month,
  }));
}

const months = monthlyTotals(days);
const formatCount = (value: number) => value.toLocaleString("ko-KR") + "건";
const short = (date: string) => shortDate(toDay(date), year);
const streakEnd =
  streak.to === today ? "오늘까지 이어지는 중" : short(streak.to) + "까지";

export default function ActivityHeatmapDemo() {
  const [selected, setSelected] = useState<string | null>(today);

  return (
    <section className="demo-surface heatmap-scene">
      <div className="heatmap-card">
        <p className="heatmap-eyebrow">골목 인쇄소 주문 현황</p>
        <h2>지난 1년 일별 주문</h2>
        <dl className="heatmap-summary">
          <div>
            <dt>1년 주문</dt>
            <dd>{formatCount(total)}</dd>
          </div>
          <div>
            <dt>가장 바빴던 날</dt>
            <dd>
              {dayName(toDay(busiest.date), year)}
              <small>주문 {formatCount(busiest.count)}</small>
            </dd>
          </div>
          <div>
            <dt>가장 긴 연속 주문</dt>
            <dd>
              {streak.length}일
              <small>
                {short(streak.from)}부터 {streakEnd}
              </small>
            </dd>
          </div>
        </dl>
        <ActivityHeatmap
          label="지난 1년 일별 주문 수"
          days={days}
          selected={selected}
          onSelect={setSelected}
          levels={levels}
          noun="주문"
          unit="건"
        />
        <details className="heatmap-table">
          <summary>월별 주문 표로 보기</summary>
          <table>
            <caption className="heatmap-hidden">월별 주문 합계</caption>
            <thead>
              <tr>
                <th scope="col">달</th>
                <th scope="col">주문</th>
                <th scope="col">주문 있는 날</th>
              </tr>
            </thead>
            <tbody>
              {months.map((month) => (
                <tr key={month.key}>
                  <th scope="row">{month.label}</th>
                  <td>{formatCount(month.orders)}</td>
                  <td>{month.open}일</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <small className="heatmap-note">
          예제 데이터라서 실제 주문과 관계없어요. 마우스를 올리면 미리 보고,
          누르면 그날을 골라요.
        </small>
      </div>
    </section>
  );
}
