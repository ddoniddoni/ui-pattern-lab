"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type Ref,
} from "react";
import {
  cellName,
  countText,
  dateOf,
  dayName,
  gridWeeks,
  groupByDay,
  maxDots,
  monthFirst,
  monthKey,
  monthStart,
  monthTitle,
  moveTarget,
  shiftMonth,
  tabbableDay,
  toDay,
  toIso,
  visibleEvents,
  weekdayName,
  weekdayOf,
  weekdayOrder,
  weekdayShort,
  yearOf,
  type CalendarDay,
  type CalendarEvent,
  type DaySummary,
  type EventTone,
  type WeekStart,
} from "./calendar";
import "./month-calendar.css";

export type { CalendarDay, CalendarEvent, DaySummary, EventTone, WeekStart };

type Props = {
  /** 보여 줄 달. "2026-12" 형식 */
  month: string;
  events: readonly CalendarEvent[];
  /** 고른 날. YYYY-MM-DD */
  selected: string | null;
  onSelect: (date: string) => void;
  onMonthChange: (month: string) => void;
  weekStartsOn?: WeekStart;
  /** 칸에 보일 요약. 칸 이름과 목록 제목 끝에도 붙는다. */
  summarize?: (day: CalendarDay) => DaySummary | null;
  /** 오늘로 표시할 날. YYYY-MM-DD */
  today?: string;
  /** 칸 이름에 쓰는 말. "예약 3건"이면 예약이다. */
  noun?: string;
  /** 고른 날에 일정이 없을 때 목록 자리에 보일 글 */
  emptyText?: string;
};

type Cell = {
  day: number;
  name: string;
  events: readonly CalendarEvent[];
  summary: DaySummary | null;
};

const previous = { name: "이전 달", Icon: ChevronLeft };
const next = { name: "다음 달", Icon: ChevronRight };

function TurnButton({
  offset,
  onTurn,
}: {
  offset: 1 | -1;
  onTurn: (offset: 1 | -1) => void;
}) {
  const { name, Icon } = offset === 1 ? next : previous;
  return (
    <button
      type="button"
      className="month-calendar-turn"
      aria-label={name}
      title={name}
      onClick={() => onTurn(offset)}
    >
      <Icon size={20} aria-hidden />
    </button>
  );
}

function DayCell({
  ref,
  cell,
  outside,
  selected,
  today,
  tabbable,
  onChoose,
  onMove,
}: {
  ref?: Ref<HTMLButtonElement>;
  cell: Cell;
  outside: boolean;
  selected: boolean;
  today: boolean;
  tabbable: boolean;
  onChoose: (day: number) => void;
  onMove: (event: KeyboardEvent<HTMLButtonElement>, day: number) => void;
}) {
  const { day, events, summary } = cell;
  const shown = events.slice(0, visibleEvents);
  const more = events.length - shown.length;
  return (
    <div
      role="gridcell"
      className="month-calendar-cell"
      aria-selected={selected}
    >
      <button
        ref={ref}
        type="button"
        tabIndex={tabbable ? 0 : -1}
        aria-label={cell.name}
        aria-current={today ? "date" : undefined}
        data-outside={outside || undefined}
        data-weekday={weekdayOf(day)}
        data-tone={summary?.tone}
        onClick={() => onChoose(day)}
        onKeyDown={(event) => onMove(event, day)}
      >
        <span className="month-calendar-date">
          {dateOf(day)}
          {today && <span className="month-calendar-today">오늘</span>}
        </span>
        <span className="month-calendar-summary">
          {summary ? (summary.short ?? summary.text) : ""}
        </span>
        <span className="month-calendar-events">
          {shown.map((item) => (
            <span
              key={item.id}
              className="month-calendar-chip"
              data-tone={item.tone}
            >
              {item.title}
            </span>
          ))}
          {more > 0 && <span className="month-calendar-more">외 {more}건</span>}
        </span>
        <span className="month-calendar-dots">
          {events.slice(0, maxDots).map((item) => (
            <i key={item.id} data-tone={item.tone} />
          ))}
        </span>
      </button>
    </div>
  );
}

// 달력 바로 뒤에 두어 고른 칸에서 읽기를 이어 가면 그날의 목록이 나온다.
function Agenda({
  cell,
  title,
  count,
  emptyText,
}: {
  cell: Cell | null;
  title: string;
  count: string;
  emptyText: string;
}) {
  if (cell === null) {
    return (
      <section className="month-calendar-agenda" aria-label="고른 날의 목록">
        <p className="month-calendar-empty">
          날짜를 고르면 그날의 목록을 보여 줘요
        </p>
      </section>
    );
  }
  const { events, summary } = cell;
  return (
    <section className="month-calendar-agenda" aria-label={cell.name}>
      <p className="month-calendar-agenda-title" data-tone={summary?.tone}>
        <strong>{title}</strong>
        <span>{count}</span>
        {summary && (
          <span className="month-calendar-agenda-summary">{summary.text}</span>
        )}
      </p>
      {events.length > 0 ? (
        <ul className="month-calendar-list">
          {events.map((item) => (
            <li key={item.id} data-tone={item.tone}>
              {item.kind && (
                <span className="month-calendar-kind">{item.kind}</span>
              )}
              <strong>{item.title}</strong>
              {item.detail && <span>{item.detail}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="month-calendar-empty">{emptyText}</p>
      )}
    </section>
  );
}

export function MonthCalendar({
  month,
  events,
  selected,
  onSelect,
  onMonthChange,
  weekStartsOn = 0,
  summarize,
  today,
  noun = "일정",
  emptyText = "일정이 없어요",
}: Props) {
  const titleId = useId();
  const hintId = useId();
  const activeButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const byDay = useMemo(() => groupByDay(events), [events]);
  const first = monthFirst(month);
  const after = monthStart(first, 1);
  const year = yearOf(first);
  const weeks = gridWeeks(first, weekStartsOn);
  const picked = selected === null ? null : toDay(selected);
  const todayDay = today === undefined ? null : toDay(today);
  const tabbable = tabbableDay(picked, todayDay, first, weeks);

  useLayoutEffect(() => {
    if (moveFocus.current) activeButton.current?.focus();
    moveFocus.current = false;
  }, [picked, first]);

  function describe(day: number): Cell {
    const list = byDay.get(day) ?? [];
    const summary = summarize?.({ date: toIso(day), events: list }) ?? null;
    const name = cellName(dayName(day, year), noun, list.length, summary);
    return { day, name, events: list, summary };
  }

  // 앞뒤 달의 날을 고르면 그 달로 넘어간다.
  function choose(day: number) {
    moveFocus.current = day !== picked;
    if (day < first || day >= after) onMonthChange(monthKey(day));
    onSelect(toIso(day));
  }

  function move(event: KeyboardEvent<HTMLButtonElement>, day: number) {
    const target = moveTarget(event.key, day, weekStartsOn);
    if (target === null) return;
    event.preventDefault();
    if (target !== day) choose(target);
  }

  // 달을 넘기면 고른 날도 같은 날짜로 옮긴다. 포커스는 버튼에 남는다.
  function turn(offset: 1 | -1) {
    moveFocus.current = false;
    onMonthChange(monthKey(monthStart(first, offset)));
    if (picked === null) return;
    // 고른 날이 다른 달에 있어도 보이는 달의 같은 날짜를 기준으로 옮긴다.
    const shown = Math.min(first + dateOf(picked) - 1, after - 1);
    onSelect(toIso(shiftMonth(shown, offset)));
  }

  const pickedCell = picked === null ? null : describe(picked);

  return (
    <div className="month-calendar">
      <div className="month-calendar-head">
        <TurnButton offset={-1} onTurn={turn} />
        <p id={titleId} className="month-calendar-title" aria-live="polite">
          {monthTitle(first)}
        </p>
        <TurnButton offset={1} onTurn={turn} />
      </div>
      <div
        role="grid"
        className="month-calendar-grid"
        aria-labelledby={titleId}
        aria-describedby={hintId}
      >
        <div role="row" className="month-calendar-row">
          {weekdayOrder(weekStartsOn).map((weekday) => (
            <div
              key={weekday}
              role="columnheader"
              className="month-calendar-weekday"
              aria-label={weekdayName(weekday)}
              data-weekday={weekday}
            >
              <span aria-hidden>{weekdayShort(weekday)}</span>
            </div>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0]} role="row" className="month-calendar-row">
            {week.map((day) => (
              <DayCell
                key={day}
                ref={day === tabbable ? activeButton : undefined}
                cell={describe(day)}
                outside={day < first || day >= after}
                selected={day === picked}
                today={day === todayDay}
                tabbable={day === tabbable}
                onChoose={choose}
                onMove={move}
              />
            ))}
          </div>
        ))}
      </div>
      <Agenda
        cell={pickedCell}
        title={picked === null ? "" : dayName(picked, year)}
        count={countText(noun, pickedCell?.events.length ?? 0)}
        emptyText={emptyText}
      />
      <p className="month-calendar-hint" id={hintId}>
        방향키로 하루와 일주일씩, Home과 End로 주의 처음과 끝, Page Up과 Page
        Down으로 한 달씩 옮겨요. 앞뒤 달의 날을 누르면 그 달로 넘어가요.
      </p>
    </div>
  );
}
