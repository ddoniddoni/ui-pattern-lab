"use client";
import { useState } from "react";
import { Popover, PopoverOption } from "./component";
export default function PopoverDemo() {
  const [color, setColor] = useState("노랑");
  return (
    <section className="demo-surface lab-scene tone-peach">
      <div className="lab-paper">
        <h2>회의 노트 라벨</h2>
        <p role="status">현재 라벨 색상은 {color}입니다.</p>
        <Popover label="라벨 색상">
          <div role="group" aria-label="색상 선택">
            {["노랑", "연두", "보라"].map((c) => (
              <PopoverOption
                key={c}
                value={c}
                selected={c === color}
                onSelect={setColor}
              />
            ))}
          </div>
        </Popover>
      </div>
    </section>
  );
}
