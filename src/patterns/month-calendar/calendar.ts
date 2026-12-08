// 날짜를 UTC 기준 일수로 다뤄 서버와 브라우저가 같은 달력을 그린다.
const dayMs = 86_400_000;
const weekdayNames = ["일", "월", "화", "수", "목", "금", "토"];
/** 늘 여섯 주를 그려 달이 바뀌어도 달력 높이가 같다. */
const gridWeekCount = 6;

/** 넓은 칸에 보여 줄 일정 수. 나머지는 "외 n건"으로 줄인다. */
export const visibleEvents = 2;
/** 좁은 칸에 찍을 점의 최대 수 */
export const maxDots = 3;

/** 0이면 일요일, 1이면 월요일부터 한 주를 그린다. */
export type WeekStart = 0 | 1;
export type EventTone = "blue" | "green" | "amber" | "rose";

export type CalendarEvent = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** 칸과 목록에 보일 짧은 이름 */
  title: string;
  /** 목록에서 이름 옆에 보일 설명 */
  detail?: string;
  /** 분류 이름. 색과 함께 목록에 글로도 보여 준다. */
  kind?: string;
  tone?: EventTone;
};

export type CalendarDay = {
  /** YYYY-MM-DD */
  date: string;
  events: readonly CalendarEvent[];
};

export type DaySummary = {
  /** 칸 이름과 목록 제목에 붙는 글. "만실", "남은 객실 2" */
  text: string;
  /** 칸에 보일 짧은 글. 없으면 text를 쓴다. */
  short?: string;
  /** alert는 좁은 칸에서도 점 대신 글로 보여 준다. */
  tone?: "alert" | "notice";
};

const asDate = (day: number) => new Date(day * dayMs);

export function toDay(iso: string) {
  const [year, month, date] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, date) / dayMs;
}

export function toIso(day: number) {
  return asDate(day).toISOString().slice(0, 10);
}

export function weekdayOf(day: number) {
  return asDate(day).getUTCDay();
}

export function dateOf(day: number) {
  return asDate(day).getUTCDate();
}

export function yearOf(day: number) {
  return asDate(day).getUTCFullYear();
}

/** "2026-12"을 그 달 1일의 일수로 바꾼다. */
export function monthFirst(month: string) {
  return toDay(`${month}-01`);
}

export function monthKey(day: number) {
  return toIso(day).slice(0, 7);
}

export function monthStart(day: number, offset = 0) {
  const date = asDate(day);
  return (
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1) / dayMs
  );
}

export function monthTitle(first: number) {
  const date = asDate(first);
  return `${date.getUTCFullYear()}년 ${date.getUTCMonth() + 1}월`;
}

/** 다른 달의 같은 날짜로 간다. 없는 날이면 그 달의 마지막 날에 멈춘다. */
export function shiftMonth(day: number, offset: number) {
  return Math.min(
    monthStart(day, offset) + dateOf(day) - 1,
    monthStart(day, offset + 1) - 1,
  );
}

function sinceWeekStart(day: number, weekStartsOn: WeekStart) {
  return (weekdayOf(day) - weekStartsOn + 7) % 7;
}

/** 그 달 1일이 든 주의 첫날부터 여섯 주를 주마다 나눈다. */
export function gridWeeks(first: number, weekStartsOn: WeekStart) {
  const start = first - sinceWeekStart(first, weekStartsOn);
  return Array.from({ length: gridWeekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => start + week * 7 + weekday),
  );
}

/** 머리 칸에 쓸 요일 번호. 0이 일요일이다. */
export function weekdayOrder(weekStartsOn: WeekStart) {
  return Array.from({ length: 7 }, (_, n) => (n + weekStartsOn) % 7);
}

export function weekdayShort(weekday: number) {
  return weekdayNames[weekday];
}

export function weekdayName(weekday: number) {
  return `${weekdayNames[weekday]}요일`;
}

/** "12월 24일 목요일". 보이는 달과 해가 다르면 앞에 연도를 붙인다. */
export function dayName(day: number, year: number) {
  const date = asDate(day);
  const prefix =
    date.getUTCFullYear() === year ? "" : `${date.getUTCFullYear()}년 `;
  const month = date.getUTCMonth() + 1;
  const weekday = weekdayName(date.getUTCDay());
  return `${prefix}${month}월 ${date.getUTCDate()}일 ${weekday}`;
}

export function countText(noun: string, count: number) {
  return `${noun} ${count.toLocaleString("ko-KR")}건`;
}

/** 칸 이름. "12월 24일 목요일, 예약 6건, 만실" */
export function cellName(
  name: string,
  noun: string,
  count: number,
  summary: DaySummary | null,
) {
  const parts = [name, countText(noun, count)];
  if (summary) parts.push(summary.text);
  return parts.join(", ");
}

export function groupByDay(events: readonly CalendarEvent[]) {
  const days = new Map<number, CalendarEvent[]>();
  for (const event of events) {
    const day = toDay(event.date);
    const list = days.get(day);
    if (list) list.push(event);
    else days.set(day, [event]);
  }
  return days;
}

type Move = (day: number, weekStartsOn: WeekStart) => number;

const moves: Record<string, Move> = {
  ArrowLeft: (day) => day - 1,
  ArrowRight: (day) => day + 1,
  ArrowUp: (day) => day - 7,
  ArrowDown: (day) => day + 7,
  Home: (day, start) => day - sinceWeekStart(day, start),
  End: (day, start) => day + 6 - sinceWeekStart(day, start),
  PageUp: (day) => shiftMonth(day, -1),
  PageDown: (day) => shiftMonth(day, 1),
};

/** 좌우는 하루, 위아래는 일주일, Page 키는 한 달씩 움직인다. */
export function moveTarget(key: string, day: number, weekStartsOn: WeekStart) {
  if (!Object.hasOwn(moves, key)) return null;
  return moves[key](day, weekStartsOn);
}

/** 고른 날이 보이면 그날, 아니면 이 달의 오늘이나 1일이 Tab을 받는다. */
export function tabbableDay(
  picked: number | null,
  today: number | null,
  first: number,
  weeks: readonly (readonly number[])[],
) {
  const from = weeks[0][0];
  const to = weeks[weeks.length - 1][6];
  if (picked !== null && picked >= from && picked <= to) return picked;
  const next = monthStart(first, 1);
  if (today !== null && today >= first && today < next) return today;
  return first;
}
