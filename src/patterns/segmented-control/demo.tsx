"use client";

import { BookOpen, File, Files } from "lucide-react";
import { useState } from "react";
import { SegmentedControl } from "./component";

// 예제 가격표. 실제 주문이나 결제는 하지 않는다.
const pages = 20;
const copies = 30;
const methods = [
  {
    value: "single",
    label: "단면",
    icon: File,
    sheets: 20,
    perSheet: 90,
    binding: 0,
    detail:
      "한 면에만 인쇄해서 뒷면이 비어요. 한 장씩 붙이거나 메모를 적는 자료에 맞아요.",
  },
  {
    value: "double",
    label: "양면",
    icon: Files,
    sheets: 10,
    perSheet: 150,
    binding: 0,
    detail:
      "앞뒤로 인쇄해서 종이가 절반만 들어요. 묶지 않고 나눠 주는 자료에 맞아요.",
  },
  {
    value: "booklet",
    label: "소책자",
    icon: BookOpen,
    sheets: 5,
    perSheet: 260,
    binding: 400,
    detail:
      "큰 종이 5장에 양면으로 인쇄한 뒤 반으로 접고 가운데를 철심으로 묶어요.",
  },
] as const;

type Method = (typeof methods)[number]["value"];

const won = (amount: number) => amount.toLocaleString("ko-KR") + "원";

function TextLines({ x }: { x: number }) {
  return (
    <>
      <line className="title-line" x1={x + 10} y1={22} x2={x + 36} y2={22} />
      {[34, 44, 54, 64].map((y) => (
        <line
          key={y}
          className="text-line"
          x1={x + 10}
          y1={y}
          x2={x + 50}
          y2={y}
        />
      ))}
      <line className="text-line" x1={x + 10} y1={74} x2={x + 32} y2={74} />
    </>
  );
}

// 고른 방식에 맞춰 종이 모양을 그린다. 같은 내용을 설명 문장으로도 보여 준다.
function Preview({ method }: { method: Method }) {
  if (method === "booklet") {
    return (
      <svg viewBox="0 0 220 120" aria-hidden>
        <rect className="sheet" x={50} y={8} width={60} height={84} rx={3} />
        <rect className="sheet" x={110} y={8} width={60} height={84} rx={3} />
        <TextLines x={50} />
        <TextLines x={110} />
        <rect className="staple" x={108} y={24} width={4} height={12} rx={1} />
        <rect className="staple" x={108} y={64} width={4} height={12} rx={1} />
        <text x={110} y={112}>
          펼친 모습
        </text>
      </svg>
    );
  }
  const single = method === "single";
  return (
    <svg viewBox="0 0 220 120" aria-hidden>
      <rect className="sheet" x={40} y={8} width={60} height={84} rx={3} />
      <TextLines x={40} />
      <rect
        className={single ? "sheet-blank" : "sheet"}
        x={120}
        y={8}
        width={60}
        height={84}
        rx={3}
      />
      {!single && <TextLines x={120} />}
      <text x={70} y={112}>
        앞면
      </text>
      <text x={150} y={112}>
        {single ? "뒷면 비움" : "뒷면"}
      </text>
    </svg>
  );
}

export default function SegmentedControlDemo() {
  const [value, setValue] = useState<Method>("double");
  const method = methods.find((item) => item.value === value) ?? methods[0];
  const perCopy = method.sheets * method.perSheet + method.binding;

  return (
    <section className="demo-surface segment-scene">
      <div className="segment-card">
        <div className="segment-head">
          <p className="segment-eyebrow">골목 인쇄소</p>
          <h2>인쇄 방식 고르기</h2>
          <p className="segment-lead">
            <b>골목 산책 안내서</b> {pages}쪽을 {copies}부 인쇄해요.
          </p>
        </div>
        <SegmentedControl
          label="인쇄 방식"
          size="large"
          options={methods}
          value={value}
          onChange={setValue}
        />
        <figure className="segment-preview">
          <Preview key={value} method={value} />
          <figcaption>{method.detail}</figcaption>
        </figure>
        <p className="segment-price" aria-live="polite" aria-atomic="true">
          <span>{method.label} 인쇄 예상 가격</span>
          <strong>{won(perCopy * copies)}</strong>
        </p>
        <p className="segment-breakdown">
          부당 {won(perCopy)} × {copies}부 (종이 {method.sheets}장
          {method.binding > 0 && `, 제본비 ${won(method.binding)} 포함`})
        </p>
        <small className="segment-note">
          예제라서 실제로 주문하거나 결제하지 않아요.
        </small>
      </div>
    </section>
  );
}
