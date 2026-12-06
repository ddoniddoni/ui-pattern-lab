"use client";
import { useState } from "react";
import { FilePicker } from "./component";
export default function FileDemo() {
  const [cover, setCover] = useState<File | null>(null);
  return (
    <section className="demo-surface lab-scene lab-expandable tone-peach">
      <div className="lab-paper">
        <h2>자료집 표지</h2>
        <FilePicker onChange={setCover} />
        <p role="status">
          {cover ? "표지로 선택했습니다." : "기본 표지를 사용합니다."}
        </p>
      </div>
    </section>
  );
}
