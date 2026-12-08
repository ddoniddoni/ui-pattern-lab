"use client";

import type { LucideIcon } from "lucide-react";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import "./segmented-control.css";

export type SegmentOption<T extends string = string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

type Props<T extends string> = {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "medium" | "large";
};

// 선택한 항목의 위치와 너비를 재서 선택 표시를 그 자리에 맞춘다.
function placeIndicator(track: HTMLElement) {
  const item = track.querySelector<HTMLElement>(
    '[role="radio"][aria-checked="true"]',
  );
  if (!item) return;
  track.style.setProperty("--segment-x", `${item.offsetLeft}px`);
  track.style.setProperty("--segment-w", `${item.offsetWidth}px`);
  // 처음 자리를 잡을 때는 숨겨 둔 표시를 바로 보여 주고, 그 뒤부터 움직임을 쓴다.
  track.dataset.placed = "";
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  size = "medium",
}: Props<T>) {
  const id = useId();
  const field = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fullWidth = useRef<HTMLDivElement>(null);
  const items = useRef<Array<HTMLButtonElement | null>>([]);
  const measured = useRef(false);
  const [compact, setCompact] = useState(false);
  const selected = options.findIndex((option) => option.value === value);
  // 선택한 항목이 없으면 첫 항목으로 들어올 수 있게 한다.
  const tabbable = selected === -1 ? 0 : selected;

  useLayoutEffect(() => {
    const root = field.current;
    const full = fullWidth.current;
    const list = track.current;
    if (!root || !full || !list) return;
    // 문구를 모두 펼친 너비가 쓸 수 있는 너비보다 크면 아이콘만 남긴다.
    // 숨긴 사본으로 재므로 아이콘만 남긴 뒤에도 판단이 흔들리지 않는다.
    // 배치가 바뀌는 중이면 다시 그린 뒤에 선택 표시를 옮긴다.
    const observer = new ResizeObserver(() => {
      const next = full.offsetWidth > root.clientWidth;
      measured.current = true;
      if (next !== root.hasAttribute("data-compact")) setCompact(next);
      else placeIndicator(list);
    });
    observer.observe(root);
    observer.observe(full);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (measured.current && track.current) placeIndicator(track.current);
  }, [value, compact]);

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = options.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = index === last ? 0 : index + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = index === 0 ? last : index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    items.current[next]?.focus();
    if (options[next].value !== value) onChange(options[next].value);
  }

  return (
    <div
      ref={field}
      className="segment-field"
      data-size={size}
      data-compact={compact || undefined}
    >
      <span id={`${id}-label`} className="segment-label">
        {label}
      </span>
      <div
        ref={track}
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className="segment-track"
      >
        {selected !== -1 && <span className="segment-indicator" aria-hidden />}
        {options.map((option, index) => {
          const Icon = option.icon;
          const checked = index === selected;
          return (
            <button
              key={option.value}
              ref={(node) => {
                items.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={index === tabbable ? 0 : -1}
              className="segment-item"
              data-icon={Icon ? true : undefined}
              title={compact && Icon ? option.label : undefined}
              onClick={() => {
                if (!checked) onChange(option.value);
              }}
              onKeyDown={(event) => move(event, index)}
            >
              {Icon && <Icon size={18} strokeWidth={2} aria-hidden />}
              <span className="segment-text" data-text={option.label}>
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
      <div className="segment-measure" aria-hidden>
        <div ref={fullWidth} className="segment-track">
          {options.map(({ value: key, label: text, icon: Icon }) => (
            <span key={key} className="segment-item">
              {Icon && <Icon size={18} strokeWidth={2} />}
              <span className="segment-text" data-text={text}>
                {text}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
