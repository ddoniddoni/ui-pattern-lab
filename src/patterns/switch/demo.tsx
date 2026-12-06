"use client";

import { useState } from "react";
import { Switch } from "./component";

export default function SwitchDemo() {
  const [marks, setMarks] = useState(true);
  return (
    <section className="demo-surface lab-scene tone-peach">
      <div className="lab-paper">
        <h2>엽서 미리보기</h2>
        <div className="print-proof">
          <div className="print-postcard" data-marks={marks}>
            골목 산책
          </div>
        </div>
        <Switch label="재단선 표시" checked={marks} onChange={setMarks} />
      </div>
    </section>
  );
}
