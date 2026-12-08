"use client";

import { AlertTriangle, CircleAlert, CircleCheck } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import {
  clockText,
  formatRange,
  formatTime as koreanTime,
  periodOf,
  slotStates,
  type SlotState,
} from "./slot-time";
import "./time-slot-picker.css";

export type SlotDay = {
  /** "2026-12-14" 같은 날짜 키 */
  id: string;
  /** "12월 14일 월요일". 칸 이름과 요약 줄에 쓴다. */
  name: string;
  /** 칸에 작게 보일 요일 "월" */
  weekday: string;
  /** 칸에 크게 보일 날짜 "14" */
  date: string;
};

export type TimeSlot = {
  /** 자정부터 지난 분. 오후 2시 30분은 870 */
  start: number;
  end: number;
  available: boolean;
  /** 마감된 까닭. 칸 이름에 함께 읽어 준다. */
  reason?: string;
};

type Props = {
  dayLabel?: string;
  timeLabel?: string;
  days: readonly SlotDay[];
  day: string;
  onDayChange: (day: string) => void;
  slots: (day: string) => readonly TimeSlot[];
  /** 고른 칸의 시작 시각. 고르지 않았으면 null */
  value: number | null;
  onChange: (start: number | null) => void;
  /** 고른 칸부터 이어서 비어 있어야 하는 칸 수 */
  duration?: number;
  /** 칸 이름, 요약 줄, 안내에 쓸 시각 글자 */
  formatTime?: (minutes: number) => string;
  /** 안내 문장에 넣을 일의 이름. "1시간 상담을 시작할 수 없어요" */
  purpose?: string;
  hint?: string;
  error?: string;
};

type Poke = { day: string; start: number };

type Message = {
  tone: "warning" | "error" | "selected" | "hint";
  text: string;
};

const icons = {
  warning: AlertTriangle,
  error: CircleAlert,
  selected: CircleCheck,
  hint: null,
};

// 방향키에 맞춰 고를 수 있는 다음 항목을 찾는다. 끝에서는 처음으로 돌아간다.
function stepTo(key: string, from: number, enabled: readonly boolean[]) {
  const count = enabled.length;
  const scan = (start: number, direction: 1 | -1) => {
    for (let offset = 0; offset < count; offset += 1) {
      const index = (((start + direction * offset) % count) + count) % count;
      if (enabled[index]) return index;
    }
    return -1;
  };
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return scan(from + 1, 1);
    case "ArrowLeft":
    case "ArrowUp":
      return scan(from - 1, -1);
    case "Home":
      return scan(0, 1);
    case "End":
      return scan(count - 1, -1);
    default:
      return null;
  }
}

function openCount(
  slots: readonly TimeSlot[],
  duration: number,
  purpose: string,
) {
  const states = slotStates(slots, duration, purpose);
  return states.filter((state) => state.status === "open").length;
}

// 칸 이름 뒤에 붙일 상태. 고를 수 없는 칸은 이유를 담는다.
function statusText(state: SlotState) {
  if (state.status === "open") return "예약 가능";
  if (state.status === "blocked") return state.problem ?? "시작 불가";
  return state.reason ? `마감, ${state.reason}` : "마감";
}

function slotNote(state: SlotState, checked: boolean, covered: boolean) {
  if (checked) return "시작";
  if (covered) return "이어서";
  if (state.status === "closed") return "마감";
  if (state.status === "blocked") return "시작 불가";
  return "";
}

// 메시지는 한 줄만 둔다. 누른 칸의 안내, 오류, 고른 결과, 도움말 순이다.
function messageFor(
  poked: SlotState | undefined,
  error: string | undefined,
  summary: string | undefined,
  hint: string,
  format: (minutes: number) => string,
): Message {
  if (poked?.status === "blocked" && poked.problem) {
    return { tone: "warning", text: poked.problem };
  }
  if (poked) {
    const reason = poked.reason ? ` (${poked.reason})` : "";
    return {
      tone: "warning",
      text: `${format(poked.start)} 칸은 마감이에요${reason}`,
    };
  }
  if (error) return { tone: "error", text: error };
  if (summary) return { tone: "selected", text: summary };
  return { tone: "hint", text: hint };
}

function DayPicker({
  label,
  days,
  value,
  counts,
  onChange,
}: {
  label: string;
  days: readonly SlotDay[];
  value: string;
  counts: readonly number[];
  onChange: (day: string) => void;
}) {
  const id = useId();
  const items = useRef<Array<HTMLButtonElement | null>>([]);
  const selected = days.findIndex((day) => day.id === value);
  const tabbable = selected === -1 ? 0 : selected;

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = stepTo(
      event.key,
      index,
      days.map(() => true),
    );
    if (next === null) return;
    event.preventDefault();
    if (next === -1) return;
    items.current[next]?.focus();
    if (days[next].id !== value) onChange(days[next].id);
  }

  return (
    <div className="slot-field">
      <span id={`${id}-label`} className="slot-label">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className="slot-days"
      >
        {days.map((day, index) => {
          const checked = index === selected;
          const open = counts[index] ?? 0;
          return (
            <button
              key={day.id}
              ref={(node) => {
                items.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${day.name}, ${open > 0 ? `시작 가능 ${open}칸` : "모두 마감"}`}
              tabIndex={index === tabbable ? 0 : -1}
              className="slot-day"
              data-full={open === 0 || undefined}
              onClick={() => {
                if (!checked) onChange(day.id);
              }}
              onKeyDown={(event) => move(event, index)}
            >
              <span className="slot-day-week">{day.weekday}</span>
              <span className="slot-day-date">{day.date}</span>
              <span className="slot-day-count">
                {open > 0 ? `${open}칸` : "마감"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SlotGroup({
  labelledBy,
  describedBy,
  invalid,
  dayName,
  states,
  selected,
  duration,
  format,
  onPick,
  onPoke,
}: {
  labelledBy: string;
  describedBy: string;
  invalid: boolean;
  dayName: string;
  states: readonly SlotState[];
  selected: number;
  duration: number;
  format: (minutes: number) => string;
  onPick: (start: number) => void;
  onPoke: (start: number) => void;
}) {
  const items = useRef<Array<HTMLButtonElement | null>>([]);
  const enabled = states.map((state) => state.status === "open");
  const firstOpen = enabled.indexOf(true);
  // 고른 칸이 없으면 첫 번째로 고를 수 있는 칸으로 들어온다.
  const tabbable = selected !== -1 ? selected : Math.max(firstOpen, 0);
  const periods = [...new Set(states.map((state) => periodOf(state.start)))];

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = stepTo(event.key, index, enabled);
    if (next === null) return;
    event.preventDefault();
    if (next === -1) return;
    items.current[next]?.focus();
    if (next !== selected) onPick(states[next].start);
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className="slot-periods"
    >
      {periods.map((period) => (
        <div key={period} className="slot-period">
          <span className="slot-period-name" aria-hidden>
            {period}
          </span>
          <div className="slot-grid">
            {states.map((state, index) => {
              if (periodOf(state.start) !== period) return null;
              const checked = index === selected;
              const covered =
                selected !== -1 &&
                index > selected &&
                index < selected + duration;
              return (
                <button
                  key={state.start}
                  ref={(node) => {
                    items.current[index] = node;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  aria-disabled={state.status !== "open" || undefined}
                  aria-label={`${dayName} ${format(state.start)}, ${statusText(state)}`}
                  tabIndex={index === tabbable ? 0 : -1}
                  className="slot-item"
                  data-status={state.status}
                  data-covered={covered || undefined}
                  onClick={() => {
                    if (state.status !== "open") onPoke(state.start);
                    else if (!checked) onPick(state.start);
                  }}
                  onKeyDown={(event) => move(event, index)}
                >
                  <span className="slot-time">{clockText(state.start)}</span>
                  <span className="slot-note">
                    {slotNote(state, checked, covered)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TimeSlotPicker({
  dayLabel = "날짜",
  timeLabel = "시작 시각",
  days,
  day,
  onDayChange,
  slots,
  value,
  onChange,
  duration = 1,
  formatTime = koreanTime,
  purpose = "예약",
  hint,
  error,
}: Props) {
  const baseId = useId();
  // 고를 수 없는 칸을 누르면 그 까닭을 메시지 줄에 보여 준다.
  const [poke, setPoke] = useState<Poke | null>(null);
  const current = days.find((item) => item.id === day) ?? days[0];
  const states = slotStates(slots(day), duration, purpose);
  const counts = days.map(({ id }) => openCount(slots(id), duration, purpose));
  const selected = states.findIndex(
    (state) => state.start === value && state.status === "open",
  );
  const last = states[selected + duration - 1];
  const summary =
    selected === -1 || !last
      ? undefined
      : `${current.name} ${formatRange(states[selected].start, last.end, formatTime)}`;
  const pokedStart = poke?.day === day ? poke.start : null;
  const poked = states.find(
    (state) => state.start === pokedStart && state.status !== "open",
  );
  const fallback =
    duration > 1
      ? `칸 ${duration}개가 이어서 비어 있어야 시작할 수 있어요`
      : "고를 수 없는 칸은 방향키가 건너뛰어요";
  const message = messageFor(
    poked,
    error,
    summary,
    hint ?? fallback,
    formatTime,
  );
  const Icon = icons[message.tone];

  function changeDay(next: string) {
    setPoke(null);
    onDayChange(next);
    // 고른 칸은 날짜별로 기억하지 않는다.
    if (value !== null) onChange(null);
  }

  function pick(start: number) {
    setPoke(null);
    onChange(start);
  }

  return (
    <div className="slot-picker">
      <DayPicker
        label={dayLabel}
        days={days}
        value={day}
        counts={counts}
        onChange={changeDay}
      />
      <div className="slot-field">
        <span id={`${baseId}-time`} className="slot-label">
          {timeLabel}
        </span>
        <SlotGroup
          labelledBy={`${baseId}-time`}
          describedBy={`${baseId}-message`}
          invalid={Boolean(error)}
          dayName={current.name}
          states={states}
          selected={selected}
          duration={duration}
          format={formatTime}
          onPick={pick}
          onPoke={(start) => setPoke({ day, start })}
        />
        <p
          id={`${baseId}-message`}
          className="slot-message"
          data-tone={message.tone}
          aria-live="polite"
        >
          {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
          <span>{message.text}</span>
        </p>
      </div>
    </div>
  );
}
