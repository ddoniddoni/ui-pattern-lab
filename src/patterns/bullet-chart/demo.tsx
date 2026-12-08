"use client";

import { BulletChart, type BulletFormat, type BulletRow } from "./component";

// 물안개 산장 2026년 12월 지표 예제. 12월 8일까지 흐름으로 본 월말 예상치다.
const rows: BulletRow[] = [
  {
    name: "매출",
    value: 17_200_000,
    target: 20_000_000,
    bands: [14_000_000, 18_000_000],
    unit: "원",
    max: 24_000_000,
  },
  {
    name: "객실 점유율",
    value: 62,
    target: 80,
    bands: [65, 80],
    unit: "%",
    max: 100,
  },
  {
    name: "후기 평점",
    value: 4.6,
    target: 4.8,
    bands: [4, 4.5],
    unit: "점",
    max: 5,
  },
  {
    name: "재방문율",
    value: 24,
    target: 22,
    bands: [12, 20],
    unit: "%",
    max: 30,
  },
];

// 매출은 원 단위로 받아 만 원으로 줄여 적고, 비율의 차이는 %p로 적는다.
const formatValue: BulletFormat = (value, row, kind) => {
  if (row.unit === "원")
    return `${(value / 10_000).toLocaleString("ko-KR")}만 원`;
  const unit = kind === "gap" && row.unit === "%" ? "%p" : row.unit;
  const amount = value.toLocaleString("ko-KR", { maximumFractionDigits: 1 });
  return `${amount}${unit}`;
};

function achieved(row: BulletRow) {
  return Math.floor(Math.round((row.value / row.target) * 10000) / 100);
}

const overCount = rows.filter((row) => row.value >= row.target).length;

export default function BulletChartDemo() {
  return (
    <section className="demo-surface bullet-scene">
      <div className="bullet-card">
        <div className="bullet-card-head">
          <p className="bullet-eyebrow">물안개 산장 2026년 12월</p>
          <h2>이번 달 목표 대비 실적</h2>
          <p className="bullet-basis">12월 8일까지 흐름으로 본 월말 예상치</p>
        </div>
        <BulletChart
          label="12월 지표별 목표 대비 실적"
          rows={rows}
          formatValue={formatValue}
        />
        <dl className="bullet-summary">
          <div>
            <dt>목표를 넘은 지표</dt>
            <dd>{overCount}개</dd>
          </div>
          <div>
            <dt>목표에 못 미친 지표</dt>
            <dd>{rows.length - overCount}개</dd>
          </div>
        </dl>
        <details className="bullet-table">
          <summary>표로 보기</summary>
          <table>
            <caption>12월 지표별 실적과 목표</caption>
            <thead>
              <tr>
                <th scope="col">지표</th>
                <th scope="col">실적</th>
                <th scope="col">목표</th>
                <th scope="col">달성률</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  <td>{formatValue(row.value, row, "value")}</td>
                  <td>{formatValue(row.target, row, "value")}</td>
                  <td>{achieved(row)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <small className="bullet-note">
          예제라서 실제 운영 자료가 아니에요.
        </small>
      </div>
    </section>
  );
}
