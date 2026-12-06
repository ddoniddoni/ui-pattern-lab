"use client";
import { useState } from "react";
import { TextField } from "./component";
export default function TextDemo() {
  const [value, setValue] = useState(""),
    [touched, touch] = useState(false),
    [locked, lock] = useState(false);
  return (
    <section className="demo-surface lab-scene tone-sage">
      <div className="lab-paper">
        <h2>새 노트</h2>
        <TextField
          label="노트 제목"
          hint="2자 이상 입력하세요."
          value={value}
          required
          disabled={locked}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => touch(true)}
          error={
            !locked && touched && value.trim().length < 2
              ? "제목을 2자 이상 입력해 주세요."
              : undefined
          }
        />
        <label className="lab-check">
          <input
            type="checkbox"
            checked={locked}
            onChange={(e) => lock(e.target.checked)}
          />
          입력 잠금
        </label>
      </div>
    </section>
  );
}
