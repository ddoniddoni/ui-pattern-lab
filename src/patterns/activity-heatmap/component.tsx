"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  amount,
  buildCalendar,
  dayName,
  describeDay,
  legendRanges,
  levelOf,
  monthLabels,
  moveTarget,
  pageBack,
  periodText,
  pickedDay,
  revealWeek,
  tabbableDay,
  toIso,
  visibleWeeks,
  weekOf,
  windowDays,
  type ActivityDay,
} from "./heatmap-calendar";
import "./activity-heatmap.css";

export type { ActivityDay };

type Props = {
  label: string;
  /** 날짜별 수. 빠진 날은 0으로 그린다. */
  days: readonly ActivityDay[];
  selected: string | null;
  onSelect: (date: string) => void;
  /** 1단계부터 4단계까지 각 색 단계의 최소값 */
  levels?: readonly number[];
  /** 칸 이름에 쓰는 말. "주문 7건"이면 noun은 주문, unit은 건이다. */
  noun?: string;
  unit?: string;
};

const weekdayNames = [
  "일요일",
  "월요일",
  "화요일",
  "수요일",
  "목요일",
  "금요일",
  "토요일",
];
const defaultLevels = [1, 3, 6, 10];
const earlier = { name: "이전 기간", Icon: ChevronLeft };
const later = { name: "다음 기간", Icon: ChevronRight };
// 이보다 좁으면 1년 대신 최근 석 달만 보여 주고 기간 넘기기 버튼을 둔다.
const compactBelow = 680;

// 끝에 닿은 버튼은 포커스를 잃지 않게 aria-disabled로 두고
// 눌러도 기간이 그대로다.
function PageButton({
  direction,
  atEdge,
  onTurn,
}: {
  direction: 1 | -1;
  atEdge: boolean;
  onTurn: (direction: 1 | -1) => void;
}) {
  const { name, Icon } = direction === 1 ? earlier : later;
  return (
    <button
      type="button"
      className="heatmap-page"
      aria-label={name}
      title={name}
      aria-disabled={atEdge}
      onClick={() => onTurn(direction)}
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}

function Detail({
  day,
  previewing,
}: {
  day: { name: string; amount: string } | null;
  previewing: boolean;
}) {
  return (
    <p className="heatmap-detail" data-preview={previewing || undefined}>
      <span className="heatmap-detail-tag">미리보기</span>
      {day ? (
        <>
          <strong>{day.name}</strong>
          <span className="heatmap-detail-count">{day.amount}</span>
        </>
      ) : (
        <span>칸을 고르면 그날의 수를 보여 줘요</span>
      )}
    </p>
  );
}

export function ActivityHeatmap({
  label,
  days,
  selected,
  onSelect,
  levels = defaultLevels,
  noun = "활동",
  unit = "건",
}: Props) {
  const hintId = useId();
  const root = useRef<HTMLDivElement>(null);
  const activeButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const [compact, setCompact] = useState(false);
  const [back, setBack] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const calendar = useMemo(() => buildCalendar(days), [days]);
  const { start, end } = visibleWeeks(calendar.weeks, back, compact);
  const { from, to } = windowDays(calendar, start, end);
  const picked = pickedDay(calendar, selected);
  const tabbable = tabbableDay(picked, from, to);
  const shown = preview ?? picked;
  const previewing = preview !== null && preview !== picked;
  const weeks = Array.from({ length: end - start }, (_, n) => start + n);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setCompact(entry.contentRect.width < compactBelow);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (moveFocus.current) activeButton.current?.focus();
    moveFocus.current = false;
  }, [picked, start]);

  function move(event: KeyboardEvent<HTMLButtonElement>, day: number) {
    const target = moveTarget(event.key, day, calendar);
    if (target === null) return;
    event.preventDefault();
    if (target === day) return;
    moveFocus.current = true;
    if (compact) {
      setBack(revealWeek(weekOf(calendar, target), calendar.weeks, back));
    }
    onSelect(toIso(target));
  }

  function turnPage(direction: 1 | -1) {
    setPreview(null);
    setBack((current) => pageBack(current, direction, calendar.weeks));
  }

  function hover(event: PointerEvent<HTMLButtonElement>, day: number) {
    if (event.pointerType !== "touch") setPreview(day);
  }

  function cell(week: number, weekday: number) {
    const day = calendar.gridStart + week * 7 + weekday;
    if (day < calendar.first || day > calendar.last) {
      return <div key={day} role="gridcell" className="heatmap-cell" />;
    }
    const count = calendar.counts.get(day) ?? 0;
    const name = `${dayName(day, calendar.year)}, ${amount(count, noun, unit)}`;
    const isTabbable = day === tabbable;
    return (
      <div
        key={day}
        role="gridcell"
        className="heatmap-cell"
        aria-selected={day === picked}
      >
        <button
          ref={isTabbable ? activeButton : undefined}
          type="button"
          tabIndex={isTabbable ? 0 : -1}
          aria-label={name}
          data-level={levelOf(count, levels)}
          data-preview={(previewing && day === preview) || undefined}
          onClick={() => onSelect(toIso(day))}
          onKeyDown={(event) => move(event, day)}
          onPointerEnter={(event) => hover(event, day)}
        />
      </div>
    );
  }

  return (
    <div
      ref={root}
      className="heatmap"
      data-compact={compact || undefined}
      style={{ "--heatmap-weeks": end - start } as CSSProperties}
    >
      <div className="heatmap-period">
        {compact && (
          <PageButton direction={1} atEdge={start === 0} onTurn={turnPage} />
        )}
        <p aria-live="polite">{periodText(from, to, calendar.year)}</p>
        {compact && (
          <PageButton
            direction={-1}
            atEdge={end === calendar.weeks}
            onTurn={turnPage}
          />
        )}
      </div>
      <div className="heatmap-body">
        <div className="heatmap-months" aria-hidden>
          {monthLabels(calendar, start, end).map((month) => (
            <span
              key={month.week}
              style={{ gridColumn: String(month.week - start + 2) }}
            >
              {month.text}
            </span>
          ))}
        </div>
        <div
          role="grid"
          className="heatmap-grid"
          aria-label={label}
          aria-describedby={hintId}
          onPointerLeave={() => setPreview(null)}
        >
          {weekdayNames.map((name, weekday) => (
            <div key={name} role="row" className="heatmap-row">
              <div
                role="rowheader"
                className="heatmap-weekday"
                aria-label={name}
                data-minor={weekday % 2 === 0 || undefined}
              >
                <span aria-hidden>{name[0]}</span>
              </div>
              {weeks.map((week) => cell(week, weekday))}
            </div>
          ))}
        </div>
      </div>
      <div className="heatmap-foot">
        <Detail
          day={describeDay(calendar, shown, noun, unit)}
          previewing={previewing}
        />
        <ul className="heatmap-legend" aria-label="색 단계">
          {legendRanges(levels, unit).map((range, level) => (
            <li key={range}>
              <span data-level={level} aria-hidden />
              {range}
            </li>
          ))}
        </ul>
      </div>
      <p className="heatmap-hint" id={hintId}>
        방향키로 하루와 일주일씩, Home과 End로 주의 처음과 끝, Page Up과 Page
        Down으로 한 달씩 옮겨요.
      </p>
    </div>
  );
}
