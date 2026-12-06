"use client";

import { useEffect, useState } from "react";
import { ProgressBar } from "./component";

const total = 12;
const controls = {
  idle: ["인쇄 대기 중", "인쇄 시작"],
  printing: ["인쇄 중", "일시정지"],
  paused: ["일시정지됨", "이어서 인쇄"],
  done: ["인쇄 완료", "다시 인쇄"],
};

export default function ProgressBarDemo() {
  const [printed, setPrinted] = useState(0);
  const [mode, setMode] = useState<"idle" | "printing" | "paused">("idle");
  const phase = printed === total ? "done" : mode;
  const [status, action] = controls[phase];

  useEffect(() => {
    if (phase !== "printing") return;
    const timer = window.setInterval(() => {
      setPrinted((count) => Math.min(count + 1, total));
    }, 500);
    return () => window.clearInterval(timer);
  }, [phase]);

  function toggle() {
    if (phase === "done") setPrinted(0);
    setMode(phase === "printing" ? "paused" : "printing");
  }

  return (
    <section className="demo-surface lab-scene tone-blue">
      <div className="lab-paper">
        <h2>엽서 인쇄</h2>
        <ProgressBar label="인쇄 진행률" value={printed} max={total} />
        <p>
          {total}장 중 {printed}장 인쇄
        </p>
        <p role="status">{status}</p>
        <button
          type="button"
          className="action-button primary"
          onClick={toggle}
        >
          {action}
        </button>
      </div>
    </section>
  );
}
