"use client";

import { useState } from "react";
import { Slider } from "./component";

export default function SliderDemo() {
  const [size, setSize] = useState(28);
  return (
    <section className="demo-surface lab-scene tone-blue">
      <div className="lab-paper">
        <h2>책 제목 조판</h2>
        <div className="print-specimen">
          <strong style={{ fontSize: size }}>골목 산책</strong>
        </div>
        <Slider
          label="글자 크기"
          min={16}
          max={40}
          value={size}
          unit="px"
          onChange={setSize}
        />
      </div>
    </section>
  );
}
