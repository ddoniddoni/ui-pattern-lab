"use client";

import { useState } from "react";
import { RadioGroup } from "./component";

const bindings = [
  {
    name: "중철 제본",
    spine: "stapled",
    detail: "가운데를 철심으로 묶어 얇은 소책자에 어울립니다.",
  },
  {
    name: "무선 제본",
    spine: "glued",
    detail: "책등을 풀로 붙여 두꺼운 본문도 한 권으로 묶습니다.",
  },
  {
    name: "스프링 제본",
    spine: "wire",
    detail: "고리를 따라 종이가 돌아가서 펼쳐 놓고 쓰기 좋습니다.",
  },
];

export default function RadioGroupDemo() {
  const [binding, setBinding] = useState(bindings[0]);
  return (
    <section className="demo-surface lab-scene tone-lilac">
      <div className="lab-paper">
        <h2>책 묶기</h2>
        <div className="print-binding">
          <RadioGroup
            label="제본 방식"
            options={bindings.map((item) => item.name)}
            value={binding.name}
            onChange={(name) =>
              setBinding(bindings.find((item) => item.name === name)!)
            }
          />
          <div
            className="print-book"
            data-spine={binding.spine}
            aria-hidden="true"
          >
            골목
            <br />
            산책
          </div>
        </div>
        <p className="print-receipt" role="status">
          {binding.detail}
        </p>
      </div>
    </section>
  );
}
