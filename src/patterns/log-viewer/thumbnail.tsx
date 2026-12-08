import { ArrowDown } from "lucide-react";
import type { CSSProperties } from "react";

// 위로 흐르는 줄. width는 내용 막대의 길이다.
const lines = [
  { id: "a", level: "info", width: 64 },
  { id: "b", level: "info", width: 48 },
  { id: "c", level: "warn", width: 70 },
  { id: "d", level: "info", width: 56 },
  { id: "e", level: "info", width: 42 },
  { id: "f", level: "info", width: 60 },
  { id: "g", level: "error", width: 74 },
  { id: "h", level: "info", width: 50 },
  { id: "i", level: "info", width: 66 },
  { id: "j", level: "warn", width: 54 },
  { id: "k", level: "info", width: 46 },
  { id: "l", level: "info", width: 62 },
];

export default function LogViewerScene() {
  return (
    <div className="mini-log">
      <span className="mini-log-chips">
        <i data-level="info">정보</i>
        <i data-level="warn">경고</i>
        <i data-level="error">오류</i>
      </span>
      <span className="mini-log-box">
        <span className="mini-log-track">
          {lines.map((line) => (
            <span
              key={line.id}
              className="mini-log-line"
              data-level={line.level}
            >
              <i />
              <b style={{ "--w": `${line.width}%` } as CSSProperties} />
            </span>
          ))}
        </span>
        <span className="mini-log-new">
          <ArrowDown />새 줄 3개
        </span>
      </span>
    </div>
  );
}
