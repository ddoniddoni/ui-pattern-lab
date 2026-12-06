"use client";

import { useState } from "react";
import { CheckboxGroup } from "./component";

const extras = ["엽서", "책갈피", "접지 지도"];

export default function CheckboxGroupDemo() {
  const [selected, setSelected] = useState(["엽서"]);
  return (
    <section className="demo-surface lab-scene tone-sage">
      <div className="lab-paper">
        <h2>책 한 권 포장하기</h2>
        <CheckboxGroup
          label="함께 넣을 인쇄물"
          options={extras}
          selected={selected}
          onChange={setSelected}
        />
        <p className="print-receipt" role="status">
          {selected.length
            ? "인쇄물 " + selected.length + "종을 함께 넣습니다."
            : "책만 포장합니다."}
        </p>
      </div>
    </section>
  );
}
