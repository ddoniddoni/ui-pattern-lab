// 날짜를 UTC 기준 일수로 다뤄 서버와 브라우저의 시간대가 달라도 같은 격자를 그린다.
const dayMs = 86_400_000;
const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

/** 좁은 화면에서 한 번에 보여 줄 주 수. 13주가 약 석 달이다. */
export const compactWeeks = 13;

export type ActivityDay = {
  /** YYYY-MM-DD */
  date: string;
  count: number;
};

export type HeatmapCalendar = {
  counts: Map<number, number>;
  first: number;
  last: number;
  /** 첫날이 속한 주의 일요일 */
  gridStart: number;
  weeks: number;
  /** 마지막 날의 연도. 다른 해의 날짜에만 연도를 붙인다. */
  year: number;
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

function monthStart(day: number, offset = 0) {
  const date = asDate(day);
  return (
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1) / dayMs
  );
}

// 31일에서 한 달 뒤로 가면 다음 달의 마지막 날에 멈춘다.
function shiftMonth(day: number, offset: number) {
  return Math.min(
    monthStart(day, offset) + asDate(day).getUTCDate() - 1,
    monthStart(day, offset + 1) - 1,
  );
}

export function shortDate(day: number, year: number) {
  const date = asDate(day);
  const prefix =
    date.getUTCFullYear() === year ? "" : `${date.getUTCFullYear()}년 `;
  return `${prefix}${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
}

/** "3월 14일 목요일". 다른 해의 날짜는 앞에 연도를 붙인다. */
export function dayName(day: number, year: number) {
  return `${shortDate(day, year)} ${weekdays[weekdayOf(day)]}요일`;
}

export function amount(count: number, noun: string, unit: string) {
  return `${noun} ${count.toLocaleString("ko-KR")}${unit}`;
}

export function buildCalendar(days: readonly ActivityDay[]): HeatmapCalendar {
  const counts = new Map<number, number>();
  for (const { date, count } of days) counts.set(toDay(date), count);
  const keys = [...counts.keys()];
  const first = Math.min(...keys);
  const last = Math.max(...keys);
  const gridStart = first - weekdayOf(first);
  return {
    counts,
    first,
    last,
    gridStart,
    weeks: Math.floor((last - gridStart) / 7) + 1,
    year: asDate(last).getUTCFullYear(),
  };
}

export function weekOf(calendar: HeatmapCalendar, day: number) {
  return Math.floor((day - calendar.gridStart) / 7);
}

/** 기간 밖의 날이나 잘못된 값은 고르지 않은 것으로 본다. */
export function pickedDay(calendar: HeatmapCalendar, selected: string | null) {
  if (selected === null) return null;
  const day = toDay(selected);
  return day >= calendar.first && day <= calendar.last ? day : null;
}

/** 고른 날이 화면 밖이면 보이는 기간의 마지막 날이 Tab을 받는다. */
export function tabbableDay(picked: number | null, from: number, to: number) {
  return picked !== null && picked >= from && picked <= to ? picked : to;
}

export function describeDay(
  calendar: HeatmapCalendar,
  day: number | null,
  noun: string,
  unit: string,
) {
  if (day === null) return null;
  const count = calendar.counts.get(day) ?? 0;
  return {
    name: dayName(day, calendar.year),
    amount: amount(count, noun, unit),
  };
}

/** levels는 1단계부터 4단계까지 각 단계의 최소값이다. */
export function levelOf(count: number, levels: readonly number[]) {
  const level = levels.filter((min) => count >= min).length;
  return Math.min(level, 4);
}

export function legendRanges(levels: readonly number[], unit: string) {
  const [one = 1] = levels;
  const lowest = one <= 1 ? `0${unit}` : `${one - 1}${unit} 이하`;
  const middle = levels.slice(0, 3).map((min, index) => {
    const max = levels[index + 1] - 1;
    return max > min ? `${min}~${max}${unit}` : `${min}${unit}`;
  });
  return [lowest, ...middle, `${levels[3]}${unit} 이상`];
}

const moves: Record<string, (day: number) => number> = {
  ArrowUp: (day) => day - 1,
  ArrowDown: (day) => day + 1,
  ArrowLeft: (day) => day - 7,
  ArrowRight: (day) => day + 7,
  Home: (day) => day - weekdayOf(day),
  End: (day) => day + 6 - weekdayOf(day),
  PageUp: (day) => shiftMonth(day, -1),
  PageDown: (day) => shiftMonth(day, 1),
};

/** 세로 줄이 한 주이므로 위아래는 하루, 좌우는 일주일씩 움직인다. */
export function moveTarget(
  key: string,
  day: number,
  calendar: HeatmapCalendar,
) {
  if (!Object.hasOwn(moves, key)) return null;
  const target = moves[key](day);
  return Math.min(calendar.last, Math.max(calendar.first, target));
}

/** back은 가장 최근 주에서 몇 주 앞으로 넘겼는지를 뜻한다. */
export function visibleWeeks(weeks: number, back: number, compact: boolean) {
  if (!compact) return { start: 0, end: weeks };
  const shortest = Math.min(weeks, compactWeeks);
  const end = Math.min(weeks, Math.max(shortest, weeks - back));
  return { start: Math.max(0, end - compactWeeks), end };
}

export function pageBack(back: number, direction: 1 | -1, weeks: number) {
  const furthest = Math.max(0, weeks - compactWeeks);
  return Math.min(furthest, Math.max(0, back + direction * compactWeeks));
}

/** 키보드로 화면 밖의 주로 가면 그 주가 보이는 만큼만 기간을 옮긴다. */
export function revealWeek(week: number, weeks: number, back: number) {
  const { start, end } = visibleWeeks(weeks, back, true);
  if (week < start) return weeks - week - compactWeeks;
  if (week >= end) return weeks - week - 1;
  return back;
}

/** 보이는 주 가운데 실제 기간에 들어가는 첫날과 마지막 날 */
export function windowDays(
  calendar: HeatmapCalendar,
  start: number,
  end: number,
) {
  return {
    from: Math.max(calendar.first, calendar.gridStart + start * 7),
    to: Math.min(calendar.last, calendar.gridStart + end * 7 - 1),
  };
}

export function periodText(from: number, to: number, year: number) {
  // 시작일에 연도가 붙으면 끝날에도 붙여 두 해에 걸친 기간임을 분명히 한다.
  const endYear = asDate(from).getUTCFullYear() === year ? year : -1;
  return `${shortDate(from, year)}부터 ${shortDate(to, endYear)}까지`;
}

/** 각 달의 1일이 있는 주에 달 이름을 단다. 마지막 줄은 글자가 넘쳐서 비운다. */
export function monthLabels(
  calendar: HeatmapCalendar,
  start: number,
  end: number,
) {
  const labels: { week: number; text: string }[] = [];
  for (let week = start; week < end - 1; week++) {
    const sunday = calendar.gridStart + week * 7;
    const first = monthStart(sunday + 6);
    if (first >= sunday && first >= calendar.first && first <= calendar.last) {
      labels.push({ week, text: `${asDate(first).getUTCMonth() + 1}월` });
    }
  }
  if (labels.length === 0 || labels[0].week - start >= 3) {
    const { from } = windowDays(calendar, start, end);
    const text = `${asDate(from).getUTCMonth() + 1}월`;
    labels.unshift({ week: start, text });
  }
  return labels;
}
