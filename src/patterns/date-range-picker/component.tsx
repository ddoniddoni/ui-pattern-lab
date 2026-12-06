"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { asDate, monthStart, shiftMonth } from "./calendar";

export type DateRange = { start: number; end: number };
const week = ["일", "월", "화", "수", "목", "금", "토"];
const fullDate = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "full",
  timeZone: "UTC",
});

function ordered(a: number, b: number) {
  return { start: Math.min(a, b), end: Math.max(a, b) };
}

type Props = {
  today: number;
  min: number;
  max: number;
  unavailable: readonly number[];
  value: DateRange | null;
  onChange: (range: DateRange | null) => void;
  renderSummary?: (range: DateRange | null, preview: boolean) => ReactNode;
};

export function DateRangePicker({
  today,
  min,
  max,
  unavailable,
  value,
  onChange,
  renderSummary,
}: Props) {
  const heading = useId();
  const hint = useId();
  const clamp = (day: number) => Math.max(min, Math.min(day, max));
  const [cursor, setCursor] = useState(() => clamp(value?.start ?? today));
  const [anchor, setAnchor] = useState<number | null>(null);
  const [candidate, setCandidate] = useState<number | null>(null);
  const pressed = useRef<number | null>(null);
  const activeButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  const first = monthStart(cursor);
  const month = asDate(first);
  const gridStart = first - month.getUTCDay();
  const next = monthStart(first, 1);
  const draft = anchor === null ? null : ordered(anchor, candidate ?? anchor);
  const isBlocked = ({ start, end }: DateRange) =>
    start < min ||
    end > max ||
    unavailable.some((day) => day >= start && day <= end);
  const blocked = draft !== null && isBlocked(draft);
  const shown =
    blocked && anchor !== null ? ordered(anchor, anchor) : (draft ?? value);
  const nights = shown ? shown.end - shown.start : 0;

  useLayoutEffect(() => {
    if (moveFocus.current) activeButton.current?.focus();
    moveFocus.current = false;
  }, [cursor]);

  function cancel() {
    setAnchor(null);
    setCandidate(null);
    pressed.current = null;
  }

  function select(day: number, start = anchor) {
    if (day < min || day > max || unavailable.includes(day)) {
      if (start !== null) setCandidate(day);
      return;
    }
    moveFocus.current = day !== cursor;
    setCursor(day);
    if (start === null) {
      setAnchor(day);
      setCandidate(null);
      return;
    }
    const range = ordered(start, day);
    if (isBlocked(range)) {
      setCandidate(day);
      return;
    }
    if (start === day) {
      setCandidate(null);
      return;
    }
    onChange(range);
    cancel();
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, day: number) {
    const weekday = asDate(day).getUTCDay();
    const step = event.shiftKey ? 12 : 1;
    const moves: Record<string, number> = {
      ArrowLeft: day - 1,
      ArrowRight: day + 1,
      ArrowUp: day - 7,
      ArrowDown: day + 7,
      Home: day - weekday,
      End: day + 6 - weekday,
      PageUp: shiftMonth(day, -step),
      PageDown: shiftMonth(day, step),
    };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    const target = clamp(moves[event.key]);
    moveFocus.current = target !== cursor;
    setCursor(target);
    if (anchor !== null) setCandidate(target);
  }

  function turnPage(offset: number) {
    setCandidate(null);
    setCursor(clamp(shiftMonth(cursor, offset)));
  }

  function dayCell(day: number) {
    const date = asDate(day);
    const closed = unavailable.includes(day);
    const disabled = day < min || day > max || closed;
    const selected = shown !== null && day >= shown.start && day <= shown.end;
    const start = day === shown?.start;
    const end = day === shown?.end;
    return (
      <td
        key={day}
        aria-selected={selected}
        data-start={start || undefined}
        data-end={end || undefined}
      >
        <button
          ref={day === cursor ? activeButton : null}
          type="button"
          tabIndex={day === cursor ? 0 : -1}
          aria-label={fullDate.format(date) + (closed ? " 예약 마감" : "")}
          aria-current={day === today ? "date" : undefined}
          aria-disabled={disabled}
          data-outside={day < first || day >= next || undefined}
          onKeyDown={(event) => navigate(event, day)}
          onClick={() => select(day)}
          onPointerDown={(event) => {
            if (
              event.pointerType === "mouse" &&
              event.button === 0 &&
              !disabled &&
              anchor === null
            ) {
              pressed.current = day;
            }
          }}
          onPointerEnter={(event) => {
            if (event.pointerType === "touch") return;
            if (event.buttons === 1 && pressed.current !== null)
              setAnchor(pressed.current);
            if (anchor !== null || pressed.current !== null) setCandidate(day);
          }}
          onPointerUp={(event) => {
            const from = pressed.current;
            pressed.current = null;
            if (event.button === 0 && from !== null && from !== day)
              select(day, from);
          }}
        >
          {date.getUTCDate()}
        </button>
      </td>
    );
  }

  function status() {
    if (blocked) return "예약 불가일이 포함돼요";
    if (anchor !== null)
      return nights ? nights + "박 미리보기" : "다른 날짜를 고르세요";
    return value ? nights + "박 선택 완료" : "첫 날짜를 고르세요";
  }

  return (
    <>
      {renderSummary?.(shown, draft !== null)}
      <div
        className="stay-calendar"
        onKeyDown={(event) => {
          if (event.key === "Escape" && anchor !== null) {
            event.stopPropagation();
            const restore = value?.start ?? anchor;
            moveFocus.current = cursor !== restore;
            setCursor(restore);
            cancel();
          }
        }}
      >
        <div className="stay-month">
          <button
            type="button"
            aria-label="이전 달"
            disabled={first <= min}
            onClick={() => turnPage(-1)}
          >
            <ChevronLeft aria-hidden size={20} />
          </button>
          <h3 id={heading} aria-live="polite">
            {month.getUTCFullYear()}년 {month.getUTCMonth() + 1}월
          </h3>
          <button
            type="button"
            aria-label="다음 달"
            disabled={next > max}
            onClick={() => turnPage(1)}
          >
            <ChevronRight aria-hidden size={20} />
          </button>
        </div>
        <table
          role="grid"
          aria-labelledby={heading}
          aria-describedby={hint}
          aria-multiselectable="true"
          data-preview={draft !== null}
          onPointerLeave={() => {
            pressed.current = null;
            setCandidate(null);
          }}
          onPointerCancel={() => {
            pressed.current = null;
          }}
        >
          <thead>
            <tr>
              {week.map((name) => (
                <th key={name} scope="col" abbr={name + "요일"}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }, (_, row) => (
              <tr key={gridStart + row * 7}>
                {week.map((_, column) => dayCell(gridStart + row * 7 + column))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="stay-foot">
          <p id={hint} role="status" data-error={blocked}>
            {status()}
          </p>
          <button
            type="button"
            disabled={!value && anchor === null}
            onClick={() => {
              cancel();
              onChange(null);
            }}
          >
            지우기
          </button>
        </div>
      </div>
    </>
  );
}
