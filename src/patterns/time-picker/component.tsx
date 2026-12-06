"use client";

import { useId, useState, type ReactNode } from "react";

const lastMinute = 24 * 60 - 1;
const digits = (value: number) => String(value).padStart(2, "0");

type Unit = "시" | "분";
type Preset = { label: string; minutes: number; icon: ReactNode };

type Props = {
  label: string;
  value: number;
  onChange: (minutes: number) => void;
  presets?: readonly Preset[];
};

export function TimePicker({ label, value, onChange, presets = [] }: Props) {
  const hint = useId();
  const [draft, setDraft] = useState<{ unit: Unit; text: string } | null>(null);
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  const limit = draft?.unit === "시" ? 23 : 59;
  const invalid =
    draft !== null &&
    (!/^\d{1,2}$/.test(draft.text) || Number(draft.text) > limit);

  function field(unit: Unit) {
    const isHour = unit === "시";
    const current = isHour ? hours : minutes;
    const max = isHour ? 23 : 59;
    const editing = draft?.unit === unit;
    const number = editing && !invalid ? Number(draft.text) : current;

    function update(next: number) {
      setDraft(null);
      onChange(isHour ? next * 60 + minutes : hours * 60 + next);
    }

    return (
      <input
        type="text"
        role="spinbutton"
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        aria-label={label + " " + unit}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={number}
        aria-valuetext={number + unit}
        aria-invalid={editing && invalid}
        aria-describedby={editing && invalid ? hint : undefined}
        value={editing ? draft.text : digits(current)}
        onFocus={(event) => event.currentTarget.select()}
        onMouseUp={(event) => {
          // WebKit의 기본 mouseup 동작이 첫 클릭의 전체 선택을 취소한다.
          if (!editing && event.button === 0) event.preventDefault();
        }}
        onChange={(event) =>
          setDraft({ unit, text: event.currentTarget.value })
        }
        onBlur={() => {
          if (editing && !invalid) update(number);
          else setDraft(null);
        }}
        onKeyDown={(event) => {
          switch (event.key) {
            case "ArrowUp":
              update((number + 1) % (max + 1));
              break;
            case "ArrowDown":
              update((number + max) % (max + 1));
              break;
            case "Home":
              update(0);
              break;
            case "End":
              update(max);
              break;
            case "Escape":
              setDraft(null);
              break;
            case "Enter":
              if (!invalid) update(number);
              break;
            default:
              return;
          }
          event.preventDefault();
          event.currentTarget.select();
        }}
      />
    );
  }

  return (
    <div className="time-picker" role="group" aria-label={label}>
      <div className="time-controls">
        <div className="time-numbers">
          <span id={hint} role="status" data-invalid={invalid}>
            {invalid
              ? draft?.unit === "시"
                ? "00~23시로 입력하세요"
                : "00~59분으로 입력하세요"
              : label}
          </span>
          <div className="time-fields">
            {field("시")}
            <span aria-hidden>:</span>
            {field("분")}
          </div>
        </div>
        {presets.length > 0 && (
          <div
            className="time-presets"
            role="group"
            aria-label="빠른 시간 선택"
          >
            {presets.map((preset) => (
              <button
                key={preset.minutes}
                type="button"
                aria-pressed={preset.minutes === value}
                onClick={() => onChange(preset.minutes)}
              >
                {preset.icon}
                {preset.label}
                <span className="sr-only">
                  {" "}
                  {Math.floor(preset.minutes / 60)}시 {preset.minutes % 60}분
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="time-ruler">
        <input
          type="range"
          min={0}
          max={lastMinute}
          step={1}
          value={value}
          aria-label={label + " 조절"}
          aria-valuetext={hours + "시 " + minutes + "분"}
          onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
          onKeyDown={(event) => {
            if (event.key !== "PageUp" && event.key !== "PageDown") return;
            event.preventDefault();
            const step = event.key === "PageUp" ? 60 : -60;
            onChange(Math.max(0, Math.min(lastMinute, value + step)));
          }}
        />
        <div className="time-labels" aria-hidden>
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>23:59</span>
        </div>
      </div>
    </div>
  );
}
