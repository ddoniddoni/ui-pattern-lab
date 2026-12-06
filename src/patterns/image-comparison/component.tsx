"use client";

import { ChevronsLeftRight, ChevronsUpDown } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

type Scene = {
  label: string;
  description: string;
  src: string;
  icon?: ReactNode;
};

type Props = {
  label: string;
  first: Scene;
  second: Scene;
  vertical: boolean;
  value: number;
  onChange: (percent: number) => void;
};

const percent = (value: number) =>
  Math.min(100, Math.max(0, Math.round(value)));

type Gesture = {
  id: number;
  origin: number;
  initial: number;
  grip: boolean;
  tapOnly: boolean;
  moved: boolean;
};

function splitAt(point: number, drag: Gesture) {
  if (!drag.grip || point <= 0 || point >= 100) return percent(point);
  if (point === drag.origin) return drag.initial;
  // 손잡이를 가장자리 안쪽에서 잡아도 양 끝까지 남은 거리를 모두 쓴다.
  if (point < drag.origin) return percent((drag.initial * point) / drag.origin);
  const progress = (point - drag.origin) / (100 - drag.origin);
  return percent(drag.initial + (100 - drag.initial) * progress);
}

export function ImageComparison({
  label,
  first,
  second,
  vertical,
  value,
  onChange,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [dragging, setDragging] = useState(false);
  const description = useId();
  const cut = percent(value);
  const Grip = vertical ? ChevronsUpDown : ChevronsLeftRight;

  function position(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return vertical
      ? ((event.clientY - box.top) / box.height) * 100
      : ((event.clientX - box.left) / box.width) * 100;
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    const target = event.target as Element;
    const grip = !!target.closest(".comparison-grip");
    const onDivider = grip || target.matches(".comparison-seam");
    gesture.current = {
      id: event.pointerId,
      origin: position(event),
      initial: cut,
      grip,
      tapOnly: event.pointerType === "touch" && vertical && !onDivider,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (event.pointerType === "mouse")
      input.current?.focus({ preventScroll: true });
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || event.pointerId !== drag.id || drag.tapOnly) return;
    const point = position(event);
    if (!drag.moved) {
      if (Math.abs(point - drag.origin) < 0.6) return;
      drag.moved = true;
      setDragging(true);
    }
    onChange(splitAt(point, drag));
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || event.pointerId !== drag.id) return;
    if (event.type === "pointerup") {
      onChange(splitAt(position(event), drag));
    } else if (drag.moved) {
      onChange(drag.initial);
    }
    gesture.current = null;
    setDragging(false);
  }

  function caption(scene: Scene, share: number) {
    return (
      <span
        className="comparison-caption"
        aria-hidden
        style={{ "--share": share } as CSSProperties}
      >
        {scene.icon}
        {scene.label} <span>{share}%</span>
      </span>
    );
  }

  return (
    <div
      className="comparison-view"
      data-axis={vertical ? "vertical" : "horizontal"}
      data-dragging={dragging}
      style={{ "--comparison-cut": cut + "%" } as CSSProperties}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
    >
      <div
        className="comparison-image"
        style={{ backgroundImage: 'url("' + second.src + '")' }}
      />
      <div
        className="comparison-image comparison-first"
        style={{ backgroundImage: 'url("' + first.src + '")' }}
      />
      <input
        ref={input}
        type="range"
        min={0}
        max={100}
        value={cut}
        aria-label={label}
        aria-describedby={description}
        aria-orientation={vertical ? "vertical" : "horizontal"}
        aria-valuetext={
          first.label +
          " " +
          cut +
          "%, " +
          second.label +
          " " +
          (100 - cut) +
          "%"
        }
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        onKeyDown={(event) => {
          const key = event.key;
          if (key === "PageUp" || key === "PageDown") {
            event.preventDefault();
            onChange(percent(cut + (key === "PageUp" ? 10 : -10)));
          }
          if (vertical && (key === "ArrowUp" || key === "ArrowDown")) {
            event.preventDefault();
            onChange(percent(cut + (key === "ArrowDown" ? 1 : -1)));
          }
        }}
      />
      <span id={description} className="sr-only">
        {first.label}에는 {first.description} {second.label}에는{" "}
        {second.description}
      </span>
      {caption(first, cut)}
      {caption(second, 100 - cut)}
      <div className="comparison-seam" aria-hidden />
      <div className="comparison-grip" aria-hidden>
        <Grip />
      </div>
    </div>
  );
}
