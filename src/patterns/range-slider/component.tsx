"use client";

import { TriangleAlert } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import "./range-slider.css";

export type RangeValue = readonly [number, number];
/** 0은 최소 손잡이, 1은 최대 손잡이 */
export type RangeThumb = 0 | 1;

type Props = {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: RangeValue;
  onChange: (value: [number, number]) => void;
  /** 두 손잡이 사이에 둘 최소 간격. 기본값은 step */
  minGap?: number;
  /** 화면과 메시지에 보여 줄 값 표기 */
  formatValue?: (value: number) => string;
  /** 화면 읽기 도구가 손잡이 값으로 읽을 문장 */
  valueText?: (value: number, thumb: RangeThumb) => string;
  /** 최소와 최대 손잡이, 숫자 입력란의 이름 */
  thumbLabels?: readonly [string, string];
  /** 숫자 입력란 뒤에 붙일 단위 */
  unit?: string;
  /** min부터 max까지 같은 너비로 나눈 구간마다의 개수 */
  histogram?: readonly number[];
  hint?: string;
};

type Limits = { min: number; max: number; step: number; gap: number };

type Drag = {
  pointerId: number;
  origin: RangeValue;
  startX: number;
  /** null이면 두 손잡이와의 거리가 같아 끄는 방향을 보고 정한다. */
  thumb: RangeThumb | null;
  /** 손잡이를 직접 잡았으면 누른 자리로 뛰지 않고 움직인 만큼만 옮긴다. */
  grab: boolean;
  moved: boolean;
};

type Draft = { thumb: RangeThumb; text: string };

type Fix = "invalid" | "min" | "max" | "gap" | "step";

const thumbs = [0, 1] as const;
const touchSlop = 6;
const thumbRadius = 22;
const keySteps = new Map([
  ["ArrowLeft", -1],
  ["ArrowDown", -1],
  ["ArrowRight", 1],
  ["ArrowUp", 1],
  ["PageDown", -10],
  ["PageUp", 10],
  ["Home", -Infinity],
  ["End", Infinity],
]);
const numberFormat = new Intl.NumberFormat("ko-KR");

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

// 소수 step에서 생기는 부동소수 오차를 지운다.
function snap(value: number, { min, step }: Limits) {
  return Number((min + Math.round((value - min) / step) * step).toFixed(6));
}

/** 손잡이 하나가 갈 수 있는 범위. 다른 손잡이와 gap만큼 떨어져 있어야 한다. */
function boundsOf(range: RangeValue, thumb: RangeThumb, limits: Limits) {
  return thumb === 0
    ? ([limits.min, range[1] - limits.gap] as const)
    : ([range[0] + limits.gap, limits.max] as const);
}

function place(
  range: RangeValue,
  thumb: RangeThumb,
  raw: number,
  limits: Limits,
): [number, number] {
  const [low, high] = boundsOf(range, thumb, limits);
  const next = clamp(snap(raw, limits), low, high);
  return thumb === 0 ? [next, range[1]] : [range[0], next];
}

function valueAt(clientX: number, rail: DOMRect, { min, max }: Limits) {
  return min + ((clientX - rail.left) / rail.width) * (max - min);
}

function xOf(value: number, rail: DOMRect, { min, max }: Limits) {
  return rail.left + ((value - min) / (max - min)) * rail.width;
}

// 더 가까운 손잡이를 고른다. 거리가 같으면 끄는 방향을 볼 때까지 미룬다.
function pickThumb(
  range: RangeValue,
  clientX: number,
  rail: DOMRect,
  limits: Limits,
) {
  const near = Math.abs(clientX - xOf(range[0], rail, limits));
  const far = Math.abs(clientX - xOf(range[1], rail, limits));
  const grab = Math.min(near, far) <= thumbRadius;
  if (Math.abs(near - far) < 2) return { thumb: null, grab };
  return { thumb: near < far ? (0 as const) : (1 as const), grab };
}

function startsDrag(active: Drag, dx: number) {
  if (active.thumb === null && dx === 0) return false;
  return active.moved || Math.abs(dx) >= touchSlop;
}

function fixOf(
  typed: number,
  next: number,
  bounds: readonly [number, number],
  limits: Limits,
): Fix | undefined {
  if (typed < bounds[0]) return bounds[0] === limits.min ? "min" : "gap";
  if (typed > bounds[1]) return bounds[1] === limits.max ? "max" : "gap";
  if (typed !== next) return "step";
  return undefined;
}

// 전각 숫자는 일반 숫자로 바꾸고 쉼표나 단위 같은 글자는 버린다.
function readEntry(
  text: string,
  range: RangeValue,
  thumb: RangeThumb,
  limits: Limits,
) {
  const digits = text.normalize("NFKC").replace(/[^\d.-]/g, "");
  const typed = Number(digits);
  if (digits === "" || !Number.isFinite(typed)) {
    return { value: range[thumb], fix: "invalid" as Fix };
  }
  const bounds = boundsOf(range, thumb, limits);
  const next = clamp(snap(typed, limits), bounds[0], bounds[1]);
  return { value: next, fix: fixOf(typed, next, bounds, limits) };
}

function bucketsOf(counts: readonly number[], min: number, max: number) {
  const width = (max - min) / counts.length;
  const tallest = Math.max(1, ...counts);
  return counts.map((count, index) => ({
    from: min + index * width,
    to: min + (index + 1) * width,
    size: (count / tallest) * 100,
  }));
}

export function RangeSlider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  minGap = step,
  formatValue = (number) => numberFormat.format(number),
  valueText = (number) => formatValue(number),
  thumbLabels = ["최솟값", "최댓값"],
  unit,
  histogram,
  hint,
}: Props) {
  const id = useId();
  const messageId = `${id}-message`;
  const rail = useRef<HTMLDivElement>(null);
  const lowThumb = useRef<HTMLDivElement>(null);
  const highThumb = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [notice, setNotice] = useState<string>();
  const limits: Limits = { min, max, step, gap: minGap };
  const percent = (number: number) => ((number - min) / (max - min)) * 100;
  const [low, high] = value;
  const buckets = histogram ? bucketsOf(histogram, min, max) : [];

  function commit(next: [number, number]) {
    if (next[0] !== low || next[1] !== high) onChange(next);
  }

  function move(thumb: RangeThumb, raw: number) {
    commit(place(value, thumb, raw, limits));
  }

  function focusThumb(thumb: RangeThumb) {
    const target = thumb === 0 ? lowThumb : highThumb;
    target.current?.focus({ preventScroll: true });
  }

  function pointerValue(active: Drag, thumb: RangeThumb, clientX: number) {
    const box = rail.current?.getBoundingClientRect();
    if (!box) return value[thumb];
    const now = valueAt(clientX, box, limits);
    if (!active.grab) return now;
    return active.origin[thumb] + now - valueAt(active.startX, box, limits);
  }

  function finish(restore: boolean) {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    setDragging(false);
    if (restore) commit([active.origin[0], active.origin[1]]);
  }

  // 끌지 않고 손을 뗐을 때. 터치로 누르거나 거리가 같은 자리를 누른 경우다.
  function settle(active: Drag, clientX: number) {
    const box = rail.current?.getBoundingClientRect();
    if (!box) return;
    const at = valueAt(clientX, box, limits);
    const thumb = active.thumb ?? (at < low ? 0 : 1);
    focusThumb(thumb);
    if (!active.grab) move(thumb, at);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const box = rail.current?.getBoundingClientRect();
    if (event.button !== 0 || !event.isPrimary || drag.current || !box) return;
    // WebKit의 뒤따르는 mousedown이 방금 준 포커스를 해제하지 않게 한다.
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const touch = event.pointerType === "touch";
    const pick = pickThumb(value, event.clientX, box, limits);
    drag.current = {
      pointerId: event.pointerId,
      origin: value,
      startX: event.clientX,
      moved: !touch,
      ...pick,
    };
    setDragging(true);
    setNotice(undefined);
    if (pick.thumb === null) return;
    focusThumb(pick.thumb);
    // 터치는 가로로 움직이거나 손을 뗄 때 옮겨 세로 스크롤과 구분한다.
    if (!touch && !pick.grab) {
      move(pick.thumb, valueAt(event.clientX, box, limits));
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (active?.pointerId !== event.pointerId) return;
    const dx = event.clientX - active.startX;
    if (!startsDrag(active, dx)) return;
    const thumb = active.thumb ?? (dx < 0 ? 0 : 1);
    if (active.thumb === null) focusThumb(thumb);
    drag.current = { ...active, thumb, moved: true };
    move(thumb, pointerValue(active, thumb, event.clientX));
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (active?.pointerId !== event.pointerId) return;
    if (active.thumb === null || !active.moved) settle(active, event.clientX);
    finish(false);
  }

  function onPointerCancel(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId === event.pointerId) finish(true);
  }

  function onThumbKeyDown(thumb: RangeThumb, event: KeyboardEvent) {
    if (event.key === "Escape" && drag.current) {
      event.preventDefault();
      finish(true);
      return;
    }
    const steps = keySteps.get(event.key);
    if (steps === undefined || drag.current) return;
    event.preventDefault();
    setNotice(undefined);
    move(thumb, value[thumb] + steps * step);
  }

  function noticeOf(fix: Fix | undefined, next: number, thumb: RangeThumb) {
    const other = thumbLabels[thumb === 0 ? 1 : 0];
    const side = thumb === 0 ? "낮은" : "높은";
    const shown = formatValue(next);
    const messages: Record<Fix, string> = {
      invalid: "숫자를 입력해 주세요. 이전 값으로 돌렸어요.",
      min: `가장 낮은 ${shown}에 맞췄어요.`,
      max: `가장 높은 ${shown}에 맞췄어요.`,
      gap: `${other}보다 ${formatValue(minGap)} ${side} ${shown}에 맞췄어요.`,
      step: `${formatValue(step)} 단위라서 ${shown}에 맞췄어요.`,
    };
    return fix && messages[fix];
  }

  function commitEntry(thumb: RangeThumb) {
    if (draft?.thumb !== thumb) return;
    setDraft(null);
    const entry = readEntry(draft.text, value, thumb, limits);
    setNotice(noticeOf(entry.fix, entry.value, thumb));
    move(thumb, entry.value);
  }

  function onEntryKeyDown(thumb: RangeThumb, event: KeyboardEvent) {
    if (event.key === "Enter") commitEntry(thumb);
    if (event.key === "Escape") setDraft(null);
  }

  return (
    <div
      className="range-field"
      data-dragging={dragging || undefined}
      style={
        {
          "--low": `${percent(low)}%`,
          "--high": `${percent(high)}%`,
        } as CSSProperties
      }
    >
      <div className="range-head">
        <span id={`${id}-label`} className="range-label">
          {label}
        </span>
        <span className="range-output">
          {formatValue(low)} ~ {formatValue(high)}
        </span>
      </div>
      <div
        className="range-track"
        role="group"
        aria-labelledby={`${id}-label`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onLostPointerCapture={onPointerCancel}
      >
        {buckets.length > 0 && (
          <div className="range-bars" aria-hidden>
            {buckets.map((bucket) => (
              <span
                key={bucket.from}
                data-in={(bucket.from < high && bucket.to > low) || undefined}
                style={{ "--size": `${bucket.size}%` } as CSSProperties}
              />
            ))}
          </div>
        )}
        <div className="range-rail" ref={rail}>
          <span className="range-fill" />
          {thumbs.map((thumb) => {
            const [from, to] = boundsOf(value, thumb, limits);
            return (
              <div
                key={thumb === 0 ? "low" : "high"}
                ref={thumb === 0 ? lowThumb : highThumb}
                className="range-thumb"
                role="slider"
                tabIndex={0}
                aria-label={thumbLabels[thumb]}
                aria-orientation="horizontal"
                aria-valuemin={from}
                aria-valuemax={to}
                aria-valuenow={value[thumb]}
                aria-valuetext={valueText(value[thumb], thumb)}
                aria-describedby={messageId}
                style={{ "--at": `${percent(value[thumb])}%` } as CSSProperties}
                onKeyDown={(event) => onThumbKeyDown(thumb, event)}
              />
            );
          })}
        </div>
      </div>
      <div className="range-inputs">
        {thumbs.map((thumb) => (
          <div key={thumb === 0 ? "low" : "high"} className="range-input">
            <label htmlFor={`${id}-${thumb}`}>{thumbLabels[thumb]}</label>
            <div className="range-input-box">
              <input
                id={`${id}-${thumb}`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                spellCheck={false}
                value={
                  draft?.thumb === thumb
                    ? draft.text
                    : numberFormat.format(value[thumb])
                }
                aria-describedby={messageId}
                onChange={(event) => {
                  setDraft({ thumb, text: event.target.value });
                  setNotice(undefined);
                }}
                onBlur={() => commitEntry(thumb)}
                onKeyDown={(event) => onEntryKeyDown(thumb, event)}
              />
              {unit && <span aria-hidden>{unit}</span>}
            </div>
          </div>
        ))}
      </div>
      <p
        id={messageId}
        className="range-message"
        data-tone={notice ? "warning" : "hint"}
        aria-live="polite"
      >
        {notice && <TriangleAlert size={16} strokeWidth={2.2} aria-hidden />}
        {notice ?? hint}
      </p>
    </div>
  );
}
