"use client";
import { CopyButton } from "./component";
const code = "ARCHIVE-042";
export default function CopyDemo() {
  return (
    <section className="demo-surface lab-scene lab-expandable tone-blue">
      <div className="lab-paper">
        <h2>자료 번호</h2>
        <code className="lab-code">{code}</code>
        <CopyButton text={code} label="자료 번호 복사" />
      </div>
    </section>
  );
}
