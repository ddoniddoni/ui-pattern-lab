"use client";

import { CircleX, Star } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from "react";
import "./star-rating.css";

type Props = {
  label: string;
  /** 0은 아직 고르지 않은 상태 */
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  step?: 0.5 | 1;
  readOnly?: boolean;
  /** 1점부터 만점까지 차례로 쓰는 문구. 3.5점은 4점 문구를 쓴다. */
  labels?: readonly string[];
  error?: string;
  hint?: string;
  ref?: Ref<HTMLDivElement>;
};

type Press = {
  pointerId: number;
  startX: number;
  moved: boolean;
};

const touchSlop = 6;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatScore(score: number) {
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

export function StarRating({
  label,
  value,
  onChange,
  max = 5,
  step = 0.5,
  readOnly = false,
  labels,
  error,
  hint,
  ref,
}: Props) {
  const id = useId();
  const press = useRef<Press | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? value;

  function wordsOf(score: number) {
    return score > 0 ? labels?.[Math.ceil(score) - 1] : undefined;
  }

  function textOf(score: number) {
    if (score === 0) return "아직 고르지 않았어요";
    const words = wordsOf(score);
    return `${max}점 중 ${formatScore(score)}점${words ? `, ${words}` : ""}`;
  }

  function commit(next: number) {
    if (next !== value) onChange?.(next);
  }

  // 별 칸은 너비가 같으므로 가로 위치를 점수로 바꾸고 step 단위로 올린다.
  // 그래서 별의 왼쪽 절반은 반 개, 오른쪽 절반은 한 개가 된다.
  function scoreAt(event: PointerEvent<HTMLElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = clamp((event.clientX - bounds.left) / bounds.width, 0, 1);
    return clamp(Math.ceil((ratio * max) / step) * step, step, max);
  }

  function cancel() {
    press.current = null;
    setPreview(null);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || press.current) return;
    // WebKit의 뒤따르는 mousedown이 방금 준 포커스를 해제하지 않게 한다.
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    const touch = event.pointerType === "touch";
    press.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      moved: !touch,
    };
    // 터치는 가로로 움직인 뒤에 미리 보여 줘서 세로 스크롤과 구분한다.
    if (!touch) setPreview(scoreAt(event));
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = press.current;
    if (!active) {
      // 마우스와 펜은 누르지 않고 올리기만 해도 미리 보여 준다.
      if (event.pointerType !== "touch") setPreview(scoreAt(event));
      return;
    }
    if (active.pointerId !== event.pointerId) return;
    if (!active.moved) {
      if (Math.abs(event.clientX - active.startX) < touchSlop) return;
      active.moved = true;
    }
    setPreview(scoreAt(event));
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (press.current?.pointerId !== event.pointerId) return;
    const next = scoreAt(event);
    press.current = null;
    setPreview(null);
    commit(next);
  }

  function onPointerCancel(event: PointerEvent<HTMLDivElement>) {
    if (press.current?.pointerId === event.pointerId) cancel();
  }

  // 벗어나면 미리보기를 지우고 확정한 점수로 돌아간다.
  function clearPreview() {
    if (!press.current) setPreview(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && press.current) {
      event.preventDefault();
      const { pointerId } = press.current;
      cancel();
      if (event.currentTarget.hasPointerCapture(pointerId)) {
        event.currentTarget.releasePointerCapture(pointerId);
      }
      return;
    }
    const keys: Record<string, number> = {
      ArrowRight: value + step,
      ArrowUp: value + step,
      ArrowLeft: value - step,
      ArrowDown: value - step,
      PageUp: value + 1,
      PageDown: value - 1,
      Home: step,
      End: max,
    };
    if (!(event.key in keys) || press.current) return;
    event.preventDefault();
    setPreview(null);
    // 한 번 고른 뒤에는 키보드로 0점(고르지 않음)으로 돌아가지 않는다.
    commit(clamp(keys[event.key], value === 0 ? 0 : step, max));
  }

  const stars = Array.from({ length: max }, (_, index) => {
    const fill = clamp(shown - index, 0, 1) * 100;
    return (
      <span
        key={index}
        className="star-rating-star"
        aria-hidden
        style={{ "--fill": `${fill}%` } as CSSProperties}
      >
        <span className="star-rating-shape">
          <Star className="star-rating-empty" strokeWidth={1.6} />
          <span className="star-rating-fill">
            <Star strokeWidth={1.6} />
          </span>
        </span>
      </span>
    );
  });

  const words = wordsOf(shown);
  const score = (
    <span
      className="star-rating-score"
      aria-hidden
      data-preview={preview !== null || undefined}
    >
      {shown > 0 ? (
        <>
          <b>{formatScore(shown)}</b>
          {words && <span>{words}</span>}
        </>
      ) : (
        <span>아직 고르지 않았어요</span>
      )}
    </span>
  );

  // 읽기 전용은 같은 모양이지만 포커스를 받지 않는 그림으로 만들고
  // 점수는 이름에 담는다.
  if (readOnly) {
    return (
      <div
        ref={ref}
        className="star-rating"
        data-readonly
        role="img"
        aria-label={`${label}: ${textOf(value)}`}
      >
        <span className="star-rating-stars">{stars}</span>
        {score}
      </div>
    );
  }

  return (
    <div
      className="star-rating-field"
      data-invalid={error ? true : undefined}
    >
      <div className="star-rating-head">
        <span id={`${id}-label`} className="star-rating-label">
          {label}
        </span>
        {score}
      </div>
      <div
        ref={ref}
        className="star-rating-stars"
        role="slider"
        tabIndex={0}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-message`}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={textOf(value)}
        aria-invalid={error ? true : undefined}
        data-preview={preview !== null || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onLostPointerCapture={onPointerCancel}
        onPointerLeave={clearPreview}
        onBlur={clearPreview}
        onKeyDown={onKeyDown}
      >
        {stars}
      </div>
      <p
        id={`${id}-message`}
        className="star-rating-message"
        data-tone={error ? "error" : "hint"}
        aria-live="polite"
      >
        {error && <CircleX size={16} strokeWidth={2.2} aria-hidden />}
        {error ?? hint}
      </p>
    </div>
  );
}
