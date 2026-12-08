"use client";

import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import {
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import "./period-metrics.css";

export type MetricPeriod<P extends string = string> = {
  value: P;
  /** 기간 고르기에 보일 이름. 예: 7일 */
  label: string;
  /** 변화 문장에 쓰는 비교 기준. 예: 직전 7일 */
  comparison: string;
  /** 지금 보는 범위와 비교하는 범위를 설명하는 한 줄 */
  basis: string;
};

export type TrendPoint = {
  /** 최고와 최저 문구에 쓰는 시점 이름 */
  label: string;
  value: number;
};

export type PeriodMetric = {
  id: string;
  label: string;
  value: number;
  previous: number;
  unit: string;
  trend: readonly TrendPoint[];
  /** 값이 커질 때 좋아지면 up, 작아질 때 좋아지면 down */
  better: "up" | "down";
  /** percent는 이전 값 대비 비율, points는 퍼센트 값끼리의 차이(%p) */
  change?: "percent" | "points";
};

type Props<P extends string> = {
  label: string;
  periods: readonly MetricPeriod<P>[];
  period: P;
  onPeriodChange: (period: P) => void;
  metrics: (period: P) => readonly PeriodMetric[];
  formatValue?: (value: number, metric: PeriodMetric) => string;
};

type Direction = "up" | "down" | "flat";

type Change = {
  direction: Direction;
  tone: "good" | "bad" | "neutral";
  badge: string;
  text: string;
};

const reduceQuery = "(prefers-reduced-motion: reduce)";
const countMs = 480;
const icons = { up: ArrowUp, down: ArrowDown, flat: Minus };
const verbs = {
  percent: { up: "늘었어요", down: "줄었어요" },
  points: { up: "높아졌어요", down: "낮아졌어요" },
};

function defaultFormat(value: number, metric: PeriodMetric) {
  return (
    value.toLocaleString("ko-KR", { maximumFractionDigits: 1 }) + metric.unit
  );
}

// 마지막 글자에 받침이 있으면 "과", 없으면 "와"를 붙인다.
function withAnd(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return `${word}와(과)`;
  return word + (code % 28 === 0 ? "와" : "과");
}

function toneOf(direction: Direction, better: PeriodMetric["better"]) {
  if (direction === "flat") return "neutral";
  return direction === better ? "good" : "bad";
}

function changeAmount(metric: PeriodMetric) {
  const { value, previous } = metric;
  if (metric.change === "points")
    return Math.round(Math.abs(value - previous) * 10) / 10;
  return Math.round(Math.abs((value - previous) / previous) * 100);
}

// 변화를 화살표 방향, 좋고 나쁨, 부호가 붙은 짧은 표시와
// 비교 기준을 적은 문장으로 바꾼다.
function describeChange(metric: PeriodMetric, comparison: string): Change {
  const { value, previous, better } = metric;
  const mode = metric.change ?? "percent";
  const unit = mode === "points" ? "%p" : "%";
  if (previous === 0 && value !== 0) {
    return {
      direction: "up",
      tone: toneOf("up", better),
      badge: "새로",
      text: `${comparison}에는 없다가 새로 생겼어요`,
    };
  }
  const amount = previous === 0 ? 0 : changeAmount(metric);
  if (amount === 0) {
    const same = value === previous ? "같아요" : "비슷해요";
    return {
      direction: "flat",
      tone: "neutral",
      badge: `0${unit}`,
      text: `${withAnd(comparison)} ${same}`,
    };
  }
  const direction = value > previous ? "up" : "down";
  const number = amount.toLocaleString("ko-KR", { maximumFractionDigits: 1 });
  return {
    direction,
    tone: toneOf(direction, better),
    badge: `${direction === "up" ? "+" : "-"}${number}${unit}`,
    text: `${comparison}보다 ${number}${unit} ${verbs[mode][direction]}`,
  };
}

function extremes(trend: readonly TrendPoint[]) {
  let high = trend[0];
  let low = trend[0];
  for (const point of trend) {
    if (point.value > high.value) high = point;
    if (point.value < low.value) low = point;
  }
  return { high, low };
}

const round = (value: number) => Math.round(value * 100) / 100;

// 가장 낮은 값과 높은 값 사이를 높이 40의 상자에 채워 작은 선으로 그린다.
function sparkline(trend: readonly TrendPoint[]) {
  const values = trend.map((point) => point.value);
  const min = Math.min(...values);
  const span = Math.max(...values) - min;
  const last = values.length - 1;
  const ys = values.map((value) =>
    round(span > 0 ? 4 + (1 - (value - min) / span) * 32 : 20),
  );
  const path = ys
    .map((y, i) => `${i ? "L" : "M"}${round((i / last) * 100)},${y}`)
    .join(" ");
  return { path, end: (ys[last] / 40) * 100 + "%" };
}

function targetIndex(key: string, index: number, last: number) {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return index === last ? 0 : index + 1;
    case "ArrowLeft":
    case "ArrowUp":
      return index === 0 ? last : index - 1;
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}

// 처음 그린 글자가 최종 값이다. 값이 바뀐 뒤에만 이전 값에서 짧게 세어 가고,
// 동작 줄이기에서는 React가 그린 최종 값을 그대로 둔다.
function CountUp({
  value,
  format,
}: {
  value: number;
  format: (value: number) => string;
}) {
  const node = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const write = useEffectEvent((current: number) => {
    if (node.current) node.current.textContent = format(current);
  });

  useLayoutEffect(() => {
    const from = shown.current;
    if (from === value) return;
    if (window.matchMedia(reduceQuery).matches) {
      shown.current = value;
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / countMs));
      const eased = 1 - (1 - progress) ** 3;
      shown.current = progress < 1 ? from + (value - from) * eased : value;
      write(shown.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    write(from);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span ref={node}>{format(value)}</span>;
}

function Trend({
  trend,
  period,
  show,
}: {
  trend: readonly TrendPoint[];
  period: string;
  show: (value: number) => string;
}) {
  if (trend.length < 2) return null;
  const { high, low } = extremes(trend);
  const { path, end } = sparkline(trend);
  const top = `최고 ${high.label} ${show(high.value)}`;
  const bottom = `최저 ${low.label} ${show(low.value)}`;
  return (
    <div className="pm-trend">
      {/* 기간이 바뀌면 새로 그려 선이 왼쪽부터 다시 나타나게 한다. */}
      <div
        key={period}
        className="pm-spark"
        aria-hidden
        style={{ "--end": end } as CSSProperties}
      >
        <svg viewBox="0 0 100 40" preserveAspectRatio="none">
          <path className="pm-area" d={`${path} L100,40 L0,40 Z`} />
          <path className="pm-line" d={path} />
        </svg>
        <span className="pm-dot" />
      </div>
      <p className="pm-extremes">{`${top}, ${bottom}`}</p>
    </div>
  );
}

function MetricCard({
  metric,
  comparison,
  period,
  format,
}: {
  metric: PeriodMetric;
  comparison: string;
  period: string;
  format: (value: number, metric: PeriodMetric) => string;
}) {
  const change = describeChange(metric, comparison);
  const Icon = icons[change.direction];
  const lowerIsBetter = metric.better === "down";
  const show = (value: number) => format(value, metric);
  return (
    <li className="pm-card">
      <div className="pm-top">
        <p className="pm-name">{metric.label}</p>
        {lowerIsBetter && <p className="pm-hint">낮을수록 좋아요</p>}
      </div>
      <strong className="pm-value">
        <CountUp value={metric.value} format={show} />
      </strong>
      <div
        className="pm-change"
        data-direction={change.direction}
        data-tone={change.tone}
      >
        <span className="pm-badge" aria-hidden>
          <Icon size={14} strokeWidth={2.6} />
          {change.badge}
        </span>
        <p className="pm-sentence">{change.text}</p>
      </div>
      <Trend trend={metric.trend} period={period} show={show} />
    </li>
  );
}

export function PeriodMetrics<P extends string>({
  label,
  periods,
  period,
  onPeriodChange,
  metrics,
  formatValue = defaultFormat,
}: Props<P>) {
  const id = useId();
  const [announcement, setAnnouncement] = useState("");
  const [redraw, setRedraw] = useState(false);
  const selected = periods.findIndex((item) => item.value === period);
  // 고른 기간이 없으면 첫 기간으로 들어올 수 있게 한다.
  const tabbable = selected === -1 ? 0 : selected;
  const current = periods[tabbable];
  const list = metrics(period);
  const trackStyle = {
    "--count": periods.length,
    "--index": selected,
  } as CSSProperties;

  function choose(index: number) {
    const next = periods[index];
    if (next.value === period) return;
    setAnnouncement(`${next.label} 기준으로 바꿨어요`);
    setRedraw(true);
    onPeriodChange(next.value);
  }

  // 선택이 포커스를 따라가므로 옮긴 칸에 포커스를 주고 바로 고른다.
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = targetIndex(event.key, index, periods.length - 1);
    if (next === null) return;
    event.preventDefault();
    const group = event.currentTarget.parentElement;
    group?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
    choose(next);
  }

  return (
    <div className="period-metrics" data-redraw={redraw || undefined}>
      <div className="pm-head">
        <span id={`${id}-label`} className="pm-label">
          {label}
        </span>
        <div
          role="radiogroup"
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-basis`}
          className="pm-periods"
          style={trackStyle}
        >
          {selected !== -1 && <span className="pm-thumb" aria-hidden />}
          {periods.map((item, index) => (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={index === selected}
              tabIndex={index === tabbable ? 0 : -1}
              className="pm-period"
              onClick={() => choose(index)}
              onKeyDown={(event) => move(event, index)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <p id={`${id}-basis`} className="pm-basis">
        {current.basis}
      </p>
      <ul className="pm-cards" aria-label={`${current.label} 기준 지표`}>
        {list.map((metric) => (
          <MetricCard
            key={metric.id}
            metric={metric}
            comparison={current.comparison}
            period={period}
            format={formatValue}
          />
        ))}
      </ul>
      <p className="pm-status" role="status">
        {announcement}
      </p>
    </div>
  );
}
