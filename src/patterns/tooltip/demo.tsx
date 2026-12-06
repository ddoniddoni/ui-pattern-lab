"use client";
import { useState } from "react";
import { Pin } from "lucide-react";
import { Tooltip } from "./component";
export default function TooltipDemo() {
  const [pinned, setPinned] = useState(false);
  return (
    <section className="demo-surface lab-scene tone-blue">
      <div className="lab-paper">
        <h2>노트 정리</h2>
        <div className="lab-note-row">
          <div>
            <h3>워크숍 준비물</h3>
            <p role="status">{pinned ? "고정됨" : "기본 순서"}</p>
          </div>
          <Tooltip text="목록 맨 위에 표시합니다">
            <button
              type="button"
              className="action-button"
              aria-pressed={pinned}
              onClick={() => setPinned(!pinned)}
            >
              <Pin size={16} aria-hidden /> 상단 고정
            </button>
          </Tooltip>
        </div>
      </div>
    </section>
  );
}
