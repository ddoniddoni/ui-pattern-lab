"use client";

import { Check, TriangleAlert } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  colorName,
  contrastRatio,
  formatRatio,
  hasStrayCharacters,
  hexToHsv,
  hsvToHex,
  hueName,
  minContrast,
  parseHex,
  readableInk,
  type Hsv,
} from "./color";
import "./color-picker.css";

export type ColorSwatch = { value: string; name: string };
export type TextColor = { value: string; name: string };

type Props = {
  label: string;
  /** "#RRGGBB" 형식의 색 */
  value: string;
  /** 끄는 동안에도 부른다. 값은 대문자 "#RRGGBB"다. */
  onChange: (value: string) => void;
  /**
   * 영역, 색상 막대, HEX 입력으로 만든 색을 확정했을 때 부른다.
   * 견본과 최근 색을 고를 때는 부르지 않는다.
   */
  onCommit?: (value: string) => void;
  swatches: readonly ColorSwatch[];
  /** 최근에 확정한 색. 앞에서부터 다섯 개를 견본 앞에 보여 준다. */
  recent?: readonly string[];
  /** 고른 색 위에 놓일 글자색. 대비가 4.5:1보다 낮으면 경고한다. */
  textColor?: TextColor;
  hint?: string;
};

type Notice = "stray" | "length" | "reverted";
type Point = { x: number; y: number };
type Drag = { pointerId: number; origin: Hsv; last: Hsv };

type SliderProps = {
  hsv: Hsv;
  describedBy: string;
  onMove: (next: Hsv) => void;
  onSettle: (next: Hsv) => void;
  onFocus: () => void;
  onBlur: () => void;
};

const recentLimit = 5;
const emptySlots = ["slot-1", "slot-2", "slot-3", "slot-4", "slot-5"];
const notices: Record<Notice, string> = {
  stray: "0에서 9, A에서 F만 쓸 수 있어요.",
  length: "3자리나 6자리로 입력해 주세요.",
  reverted: "올바른 값이 아니라 이전 색으로 되돌렸어요.",
};
const areaHelp =
  "좌우 방향키로 채도를, 위아래 방향키로 밝기를 1%씩 바꿔요. Shift를 함께 누르면 10%씩 바꿔요.";
const areaKeys = new Map<string, readonly ["s" | "v", number]>([
  ["ArrowLeft", ["s", -1]],
  ["ArrowRight", ["s", 1]],
  ["ArrowDown", ["v", -1]],
  ["ArrowUp", ["v", 1]],
]);
const hueKeys = new Map([
  ["ArrowLeft", -1],
  ["ArrowDown", -1],
  ["ArrowRight", 1],
  ["ArrowUp", 1],
  ["PageDown", -10],
  ["PageUp", 10],
  ["Home", -Infinity],
  ["End", Infinity],
]);

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

/** 상자 안 거리를 0에서 100 사이의 정수 퍼센트로 바꾼다. */
function percentAt(offset: number, size: number) {
  return Math.round((clamp(offset, 0, size) / size) * 100);
}

function pointOf(event: PointerEvent) {
  return { x: event.clientX, y: event.clientY };
}

function nextIndex(key: string, index: number, count: number) {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % count;
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return (index - 1 + count) % count;
  }
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

/** 고른 색 위의 글자 대비가 기준보다 낮을 때 보여 줄 경고 */
function contrastOf(hex: string, textColor?: TextColor) {
  if (!textColor) return null;
  const ratio = contrastRatio(hex, parseHex(textColor.value) ?? "#000000");
  if (ratio >= minContrast) return null;
  return `${textColor.name} 대비 ${formatRatio(ratio)}, ${minContrast}:1보다 낮아요.`;
}

/**
 * 영역과 색상 막대가 함께 쓰는 포인터 끌기.
 * 누른 자리로 바로 옮기고, 끄는 동안 따라가고, 손을 떼면 확정한다.
 */
function useDrag(
  read: (point: Point, base: Hsv) => Hsv,
  current: Hsv,
  onMove: (next: Hsv) => void,
  onSettle: (next: Hsv) => void,
) {
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState(false);

  function finish(restore: boolean) {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    setDragging(false);
    if (restore) onMove(active.origin);
    else onSettle(active.last);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return;
    // WebKit의 뒤따르는 mousedown이 방금 준 포커스를 해제하지 않게 한다.
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
    const next = read(pointOf(event), current);
    drag.current = { pointerId: event.pointerId, origin: current, last: next };
    setDragging(true);
    onMove(next);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (active?.pointerId !== event.pointerId) return;
    const next = read(pointOf(event), active.last);
    drag.current = { ...active, last: next };
    onMove(next);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId === event.pointerId) finish(false);
  }

  // 세로 스크롤로 넘어가는 등 끌기가 취소되면 누르기 전 색으로 돌린다.
  function onPointerCancel(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId === event.pointerId) finish(true);
  }

  /** 끄는 중이면 키를 가로챈다. Escape는 누르기 전 색으로 돌린다. */
  function holdKey(event: KeyboardEvent) {
    if (!drag.current) return false;
    if (event.key === "Escape") {
      event.preventDefault();
      finish(true);
    }
    return true;
  }

  return {
    dragging,
    holdKey,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture: onPointerCancel,
    },
  };
}

function ColorArea({
  hsv,
  describedBy,
  onMove,
  onSettle,
  onFocus,
  onBlur,
}: SliderProps) {
  const area = useRef<HTMLDivElement>(null);
  const { dragging, holdKey, handlers } = useDrag(
    (point, base) => {
      const box = area.current?.getBoundingClientRect();
      if (!box) return base;
      return {
        ...base,
        s: percentAt(point.x - box.left, box.width),
        v: 100 - percentAt(point.y - box.top, box.height),
      };
    },
    hsv,
    onMove,
    onSettle,
  );

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (holdKey(event)) return;
    const key = areaKeys.get(event.key);
    if (!key) return;
    event.preventDefault();
    const [axis, direction] = key;
    const step = event.shiftKey ? 10 : 1;
    onMove({ ...hsv, [axis]: clamp(hsv[axis] + direction * step, 0, 100) });
  }

  return (
    <div
      ref={area}
      className="color-area"
      role="slider"
      tabIndex={0}
      aria-label="채도와 밝기"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={hsv.s}
      aria-valuetext={`채도 ${hsv.s}%, 밝기 ${hsv.v}%`}
      aria-describedby={describedBy}
      data-dragging={dragging || undefined}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      {...handlers}
    >
      <span className="color-area-thumb" aria-hidden />
    </div>
  );
}

function HueBar({
  hsv,
  describedBy,
  onMove,
  onSettle,
  onFocus,
  onBlur,
}: SliderProps) {
  const rail = useRef<HTMLSpanElement>(null);
  const { dragging, holdKey, handlers } = useDrag(
    (point, base) => {
      const box = rail.current?.getBoundingClientRect();
      if (!box) return base;
      const ratio = clamp(point.x - box.left, 0, box.width) / box.width;
      return { ...base, h: Math.round(ratio * 359) };
    },
    hsv,
    onMove,
    onSettle,
  );

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (holdKey(event)) return;
    const steps = hueKeys.get(event.key);
    if (steps === undefined) return;
    event.preventDefault();
    const step = event.shiftKey ? 10 : 1;
    onMove({ ...hsv, h: clamp(hsv.h + steps * step, 0, 359) });
  }

  return (
    <div
      className="color-hue"
      role="slider"
      tabIndex={0}
      aria-label="색상"
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={hsv.h}
      aria-valuetext={`${hsv.h}도, ${hueName(hsv.h)}`}
      aria-describedby={describedBy}
      data-dragging={dragging || undefined}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      {...handlers}
    >
      <span ref={rail} className="color-hue-rail">
        <span className="color-hue-thumb" aria-hidden />
      </span>
    </div>
  );
}

function SwatchGroup({
  label,
  items,
  value,
  onPick,
  slots = 0,
  empty,
}: {
  label: string;
  items: readonly ColorSwatch[];
  value: string;
  onPick: (value: string) => void;
  /** 색이 모자라도 이만큼의 자리를 잡아 두어 아래 내용이 밀리지 않게 한다. */
  slots?: number;
  empty?: string;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const selected = items.findIndex((item) => item.value === value);
  // 고른 색이 없으면 첫 견본으로 들어올 수 있게 한다.
  const tabbable = selected === -1 ? 0 : selected;
  const free = emptySlots.slice(items.length, slots);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextIndex(event.key, index, items.length);
    if (next === null) return;
    event.preventDefault();
    buttons.current[next]?.focus();
    if (next !== selected) onPick(items[next].value);
  }

  return (
    <div className="color-swatches">
      <span id={labelId} className="color-swatches-label">
        {label}
        {items.length === 0 && empty && <small>{empty}</small>}
      </span>
      {items.length === 0 ? (
        <div className="color-swatch-row">
          {free.map((slot) => (
            <span key={slot} className="color-swatch-slot" aria-hidden />
          ))}
        </div>
      ) : (
        <div
          className="color-swatch-row"
          role="radiogroup"
          aria-labelledby={labelId}
        >
          {items.map((item, index) => {
            const checked = index === selected;
            const name = `${item.name} ${item.value}`;
            return (
              <button
                key={item.value}
                ref={(node) => {
                  buttons.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={name}
                title={name}
                tabIndex={index === tabbable ? 0 : -1}
                className="color-swatch"
                style={
                  {
                    "--swatch": item.value,
                    "--swatch-ink": readableInk(item.value),
                  } as CSSProperties
                }
                onClick={() => {
                  if (!checked) onPick(item.value);
                }}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                {checked && <Check size={18} strokeWidth={3} aria-hidden />}
              </button>
            );
          })}
          {free.map((slot) => (
            <span key={slot} className="color-swatch-slot" aria-hidden />
          ))}
        </div>
      )}
    </div>
  );
}

/** 올바른 HEX만 남기고 같은 색은 한 번만 둔다. */
function recentSwatches(recent: readonly string[]) {
  const values = new Set<string>();
  for (const item of recent) {
    const hex = parseHex(item);
    if (hex) values.add(hex);
  }
  return [...values].slice(0, recentLimit).map((hex) => ({
    value: hex,
    name: colorName(hexToHsv(hex)),
  }));
}

export function ColorPicker({
  label,
  value,
  onChange,
  onCommit,
  swatches,
  recent = [],
  textColor,
  hint,
}: Props) {
  const id = useId();
  const labelId = `${id}-label`;
  const outputId = `${id}-output`;
  const helpId = `${id}-help`;
  const inputId = `${id}-hex`;
  const messageId = `${id}-message`;
  const hex = parseHex(value) ?? "#000000";
  const [hsv, setHsv] = useState(() => hexToHsv(hex));
  const [draft, setDraft] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  // 마지막으로 확정한 색. 같은 색을 두 번 확정하지 않는다.
  const settled = useRef(hex);
  // 끌거나 방향키로 만든 HSV를 그대로 쓰고, 밖에서 값이 바뀌었으면 새 값에서
  // 다시 계산한다. 회색과 검정에서도 색상과 채도 손잡이가 제자리에 남는다.
  const shown = hsvToHex(hsv) === hex ? hsv : hexToHsv(hex, hsv);
  const swatchItems = swatches.map((item) => ({
    ...item,
    value: parseHex(item.value) ?? item.value,
  }));
  // 입력란의 문제, 글자 대비 경고, 안내 순으로 하나만 보여 준다.
  const message = notice ? notices[notice] : contrastOf(hex, textColor);

  function emit(next: string) {
    if (next !== hex) onChange(next);
  }

  function settle(next: string) {
    if (next === settled.current) return;
    settled.current = next;
    onCommit?.(next);
  }

  function move(next: Hsv) {
    setHsv(next);
    setNotice(null);
    emit(hsvToHex(next));
  }

  function pick(next: string) {
    setHsv(hexToHsv(next, shown));
    setNotice(null);
    settled.current = next;
    emit(next);
  }

  function commitDraft(leaving: boolean) {
    if (draft === null) return;
    const next = parseHex(draft);
    if (next) {
      setDraft(null);
      setNotice(null);
      setHsv(hexToHsv(next, shown));
      emit(next);
      settle(next);
      return;
    }
    // 떠나면 마지막 올바른 값으로 되돌리고, Enter면 고칠 수 있게 남겨 둔다.
    if (leaving) {
      setDraft(null);
      setNotice("reverted");
      return;
    }
    setNotice(hasStrayCharacters(draft) ? "stray" : "length");
  }

  function onHexKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft(false);
    }
    if (event.key === "Escape" && draft !== null) {
      setDraft(null);
      setNotice(null);
    }
  }

  const sliderProps = {
    hsv: shown,
    onMove: move,
    onSettle: (next: Hsv) => settle(hsvToHex(next)),
    onFocus: () => {
      settled.current = hex;
    },
    onBlur: () => settle(hex),
  };

  return (
    <div
      className="color-field"
      role="group"
      aria-labelledby={labelId}
      style={
        {
          "--hue": String(shown.h),
          "--hue-at": `${(shown.h / 359) * 100}%`,
          "--x": `${shown.s}%`,
          "--y": `${100 - shown.v}%`,
          "--color": hex,
        } as CSSProperties
      }
    >
      <div className="color-head">
        <span id={labelId} className="color-label">
          {label}
        </span>
        <span id={outputId} className="color-output">
          <span className="color-chip" aria-hidden />
          <b>{hex}</b>
          <span>{colorName(shown)}</span>
        </span>
      </div>
      <ColorArea {...sliderProps} describedBy={`${outputId} ${helpId}`} />
      <HueBar {...sliderProps} describedBy={outputId} />
      <SwatchGroup
        label="최근 색"
        items={recentSwatches(recent)}
        value={hex}
        onPick={pick}
        slots={recentLimit}
        empty="아직 없어요"
      />
      <SwatchGroup label="견본" items={swatchItems} value={hex} onPick={pick} />
      <div className="color-hex">
        <label htmlFor={inputId}>HEX 값</label>
        <input
          id={inputId}
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={draft ?? hex}
          aria-invalid={notice === "stray" || notice === "length" || undefined}
          aria-describedby={messageId}
          onChange={(event) => {
            setDraft(event.target.value);
            setNotice(hasStrayCharacters(event.target.value) ? "stray" : null);
          }}
          onBlur={() => commitDraft(true)}
          onKeyDown={onHexKeyDown}
        />
      </div>
      <p
        id={messageId}
        className="color-message"
        data-tone={message ? "warning" : "hint"}
        aria-live="polite"
      >
        {message && <TriangleAlert size={16} strokeWidth={2.2} aria-hidden />}
        {message ?? hint}
      </p>
      <span id={helpId} className="sr-only">
        {areaHelp}
      </span>
    </div>
  );
}
