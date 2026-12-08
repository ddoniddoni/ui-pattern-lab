"use client";

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import "./line-chart.css";

export type ChartPoint = {
  /** 화면 읽기 도구와 말풍선에 쓰는 전체 이름 */
  label: string;
  value: number;
  /** 가로축 아래에 표시할 짧은 이름 */
  tick?: string;
};

type Props = {
  label: string;
  points: readonly ChartPoint[];
  index: number;
  onIndexChange: (index: number) => void;
  formatValue?: (value: number) => string;
  reference?: { value: number; label: string };
};

type Drag = {
  pointerId: number;
  origin: number;
  startX: number;
  touch: boolean;
  moved: boolean;
};

const touchSlop = 6;
const pageStep = 7;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function LineChart({
  label,
  points,
  index,
  onIndexChange,
  formatValue = (value) => value.toLocaleString("ko-KR"),
  reference,
}: Props) {
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState(false);
  const hintId = useId();
  const last = points.length - 1;
  const top =
    Math.max(...points.map((point) => point.value), reference?.value ?? 0) *
      1.12 || 1;
  const x = (i: number) => (last > 0 ? (i / last) * 100 : 50);
  const y = (value: number) => 100 - (value / top) * 100;
  const line = points
    .map((point, i) => `${i ? "L" : "M"}${x(i)},${y(point.value)}`)
    .join(" ");
  const current = points[index];
  const position = {
    "--x": x(index) + "%",
    "--y": y(current.value) + "%",
  } as CSSProperties;

  function select(next: number) {
    const value = clamp(next, 0, last);
    if (value !== index) onIndexChange(value);
  }

  function indexAt(event: PointerEvent<HTMLElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / bounds.width;
    return Math.round(clamp(ratio, 0, 1) * last);
  }

  function finish(restore: boolean) {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    setDragging(false);
    if (restore) onIndexChange(active.origin);
  }

  return (
    <div className="line-chart" data-dragging={dragging || undefined}>
      <div className="line-chart-tip" aria-hidden style={position}>
        <span>{current.label}</span>
      </div>
      <div
        className="line-chart-plot"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-describedby={hintId}
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={points.length}
        aria-valuenow={index + 1}
        aria-valuetext={`${current.label} ${formatValue(current.value)}`}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary || drag.current) return;
          // WebKit의 뒤따르는 mousedown이 방금 준 포커스를 해제하지 않게 한다.
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          const touch = event.pointerType === "touch";
          drag.current = {
            pointerId: event.pointerId,
            origin: index,
            startX: event.clientX,
            touch,
            moved: !touch,
          };
          setDragging(true);
          // 터치는 가로로 움직이거나 손을 뗄 때 선택해 세로 스크롤과 구분한다.
          if (!touch) select(indexAt(event));
        }}
        onPointerMove={(event) => {
          const active = drag.current;
          if (active?.pointerId !== event.pointerId) return;
          if (!active.moved) {
            if (Math.abs(event.clientX - active.startX) < touchSlop) return;
            active.moved = true;
          }
          select(indexAt(event));
        }}
        onPointerUp={(event) => {
          if (drag.current?.pointerId !== event.pointerId) return;
          select(indexAt(event));
          finish(false);
        }}
        onPointerCancel={(event) => {
          if (drag.current?.pointerId === event.pointerId) finish(true);
        }}
        onLostPointerCapture={(event) => {
          if (drag.current?.pointerId === event.pointerId) finish(true);
        }}
        onKeyDown={(event) => {
          const keys: Record<string, number> = {
            ArrowLeft: index - 1,
            ArrowDown: index - 1,
            ArrowRight: index + 1,
            ArrowUp: index + 1,
            PageDown: index - pageStep,
            PageUp: index + pageStep,
            Home: 0,
            End: last,
          };
          if (event.key === "Escape" && drag.current) {
            event.preventDefault();
            finish(true);
            return;
          }
          if (!(event.key in keys) || drag.current) return;
          event.preventDefault();
          select(keys[event.key]);
        }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path className="line-chart-area" d={`${line} L100,100 L0,100 Z`} />
          {reference && (
            <line
              className="line-chart-reference"
              x1="0"
              x2="100"
              y1={y(reference.value)}
              y2={y(reference.value)}
            />
          )}
          <path className="line-chart-line" d={line} />
        </svg>
        <span className="line-chart-guide" aria-hidden style={position} />
        <span className="line-chart-dot" aria-hidden style={position} />
      </div>
      <div className="line-chart-ticks" aria-hidden>
        {points.map((point, i) =>
          point.tick ? (
            <span key={i} style={{ "--x": x(i) + "%" } as CSSProperties}>
              {point.tick}
            </span>
          ) : null,
        )}
      </div>
      {reference && (
        <p className="line-chart-legend">
          <span aria-hidden />
          {reference.label}
        </p>
      )}
      <p className="line-chart-hint" id={hintId}>
        누른 채 좌우로 움직이거나 방향키로 날짜를 옮기세요
      </p>
    </div>
  );
}
