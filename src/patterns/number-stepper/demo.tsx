"use client";

import { useState } from "react";
import { NumberStepper } from "./component";

const min = 1;
const max = 20;
const sheetsPerCopy = 8;

export default function NumberStepperDemo() {
  const [copies, setCopies] = useState<number | null>(3);
  return (
    <section className="demo-surface lab-scene tone-sage">
      <div className="lab-paper">
        <h2>소책자 인쇄</h2>
        <p>한 부에 종이 {sheetsPerCopy}장이 필요합니다.</p>
        <NumberStepper
          label="인쇄 부수"
          value={copies}
          min={min}
          max={max}
          onChange={setCopies}
        />
        <p className="print-receipt" role="status">
          {copies !== null
            ? "필요한 종이 " + copies * sheetsPerCopy + "장"
            : "인쇄 부수를 확인하세요."}
        </p>
      </div>
    </section>
  );
}
