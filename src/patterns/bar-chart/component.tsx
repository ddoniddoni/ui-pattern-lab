"use client";

import { useId, type CSSProperties, type KeyboardEvent } from "react";
import "./bar-chart.css";

export type ChartBar = {
  /** 버튼 이름과 넓은 화면의 가로축에 쓰는 이름. 막대마다 달라야 한다. */
  label: string;
  value: number;
  /** 좁은 화면의 가로축에 쓰는 짧은 이름 */
  short?: string;
};

type Props = {
  label: string;
  bars: readonly ChartBar[];
  selected: number;
  onSelect: (index: number) => void;
  formatValue?: (value: number) => string;
  goal?: { value: number; label: string };
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function targetIndex(key: string, index: number, last: number) {
  const keys: Record<string, number> = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    Home: 0,
    End: last,
  };
  return key in keys ? clamp(keys[key], 0, last) : null;
}

export function BarChart({
  label,
  bars,
  selected,
  onSelect,
  formatValue = (value) => value.toLocaleString("ko-KR"),
  goal,
}: Props) {
  const hintId = useId();
  const last = bars.length - 1;
  const top =
    Math.max(...bars.map((bar) => bar.value), goal?.value ?? 0) * 1.12 || 1;

  // 선택이 포커스를 따라가므로 옮긴 막대에 포커스를 주고 바로 고른다.
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = targetIndex(event.key, index, last);
    if (next === null) return;
    event.preventDefault();
    const list = event.currentTarget.closest("ul");
    list?.querySelectorAll("button")[next]?.focus();
    if (next !== selected) onSelect(next);
  }

  return (
    <div className="bar-chart">
      <div
        className="bar-chart-plot"
        style={{ "--goal": goal ? goal.value / top : 0 } as CSSProperties}
      >
        {goal && <span className="bar-chart-goal" aria-hidden />}
        <ul
          className="bar-chart-bars"
          aria-label={label}
          aria-describedby={hintId}
        >
          {bars.map((bar, i) => {
            const over = goal !== undefined && bar.value >= goal.value;
            const status = over ? ", 목표 넘음" : "";
            const name = `${bar.label}, ${formatValue(bar.value)}${status}`;
            return (
              <li key={bar.label}>
                <button
                  type="button"
                  className="bar-chart-column"
                  tabIndex={i === selected ? 0 : -1}
                  aria-label={name}
                  aria-pressed={i === selected}
                  data-over={over || undefined}
                  data-zero={bar.value === 0 || undefined}
                  onClick={() => onSelect(i)}
                  onKeyDown={(event) => move(event, i)}
                  style={{ "--h": bar.value / top, "--i": i } as CSSProperties}
                >
                  <span className="bar-chart-slot" aria-hidden>
                    <span className="bar-chart-bar" />
                  </span>
                  <span className="bar-chart-tick" aria-hidden>
                    <span className="bar-chart-tick-full">{bar.label}</span>
                    <span className="bar-chart-tick-short">
                      {bar.short ?? bar.label}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {goal && (
        <ul className="bar-chart-legend" aria-label="범례">
          <li>
            <span className="bar-chart-key-goal" aria-hidden />
            {goal.label}
          </li>
          <li>
            <span className="bar-chart-key-over" aria-hidden />
            목표를 넘은 막대
          </li>
        </ul>
      )}
      <p className="bar-chart-hint" id={hintId}>
        막대를 누르거나 좌우 방향키로 옮기세요
      </p>
    </div>
  );
}
