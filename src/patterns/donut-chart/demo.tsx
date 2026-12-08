"use client";

import { useState } from "react";
import { DonutChart, type DonutItem } from "./component";

// 골목 인쇄소의 2026년 12월 1일부터 8일까지 주문 401건.
// 현수막, 봉투, 엽서는 각각 3%보다 작아 기타 한 조각으로 묶인다.
const items: DonutItem[] = [
  { name: "명함", value: 152, color: "light-dark(#2456a6, #7fa8ef)" },
  { name: "전단지", value: 93, color: "light-dark(#d4661f, #f09a5c)" },
  { name: "스티커", value: 62, color: "light-dark(#24876a, #5cc79f)" },
  { name: "포스터", value: 46, color: "light-dark(#a83d8c, #e48acb)" },
  { name: "책자", value: 27, color: "light-dark(#a8861a, #e0c055)" },
  { name: "현수막", value: 10, color: "light-dark(#7d8794, #7a8494)" },
  { name: "봉투", value: 7, color: "light-dark(#7d8794, #7a8494)" },
  { name: "엽서", value: 4, color: "light-dark(#7d8794, #7a8494)" },
];
const orders = (value: number) => `${value.toLocaleString("ko-KR")}건`;

export default function DonutChartDemo() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <section className="demo-surface donut-scene">
      <div className="donut-card">
        <p className="donut-eyebrow">골목 인쇄소 12월</p>
        <h2>이번 달 주문 종류</h2>
        <p className="donut-period">
          12월 1일부터 8일까지 들어온 주문을 종류별로 나눴어요.
        </p>
        <DonutChart
          label="이번 달 주문 종류 비율"
          items={items}
          selected={selected}
          onSelect={setSelected}
          formatValue={orders}
          valueLabel="주문"
        />
        <small className="donut-note">
          예제라서 실제 주문 자료가 아니에요. 비율은 반올림한 합이 100%가 되도록
          나머지가 큰 항목부터 1%씩 더해 맞췄어요.
        </small>
      </div>
    </section>
  );
}
