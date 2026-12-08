// 물안개 산장 예약 지표 예제의 데이터와 집계를 모았다. 실제 예약 자료가 아니다.
// 기준 시각은 2026년 12월 8일 18시이고, 날짜는 UTC 일수로 계산해
// 서버와 브라우저가 같은 결과를 낸다.
import type { MetricPeriod, PeriodMetric, TrendPoint } from "./component";

export type LodgePeriod = "today" | "week" | "month";

type Tally = { bookings: number; cancels: number; nights: number };
type Slot = Tally & { label: string };
type Measure = Omit<PeriodMetric, "value" | "previous" | "trend"> & {
  read: (tally: Tally) => number;
};

const dayMs = 86400000;
const firstDay = Date.UTC(2026, 9, 10) / dayMs;
const nightly = 120000;

// 10월 10일부터 12월 8일까지 60일 동안 하루에 들어온 예약, 그중 취소한 예약,
// 취소하지 않은 예약의 숙박일 합이다. 12월 8일은 18시까지 모은 값이다.
const dailyBookings = [
  4, 8, 7, 6, 5, 6, 4, 8, 6, 8, 10, 7, 7, 6, 7, 9, 10, 10, 8, 9, 7, 6, 6, 8, 9,
  7, 6, 8, 8, 7, 9, 12, 6, 8, 6, 8, 8, 12, 9, 9, 8, 7, 7, 7, 11, 13, 7, 11, 11,
  11, 10, 13, 11, 12, 12, 13, 10, 14, 11, 10,
];
const dailyCancels = [
  2, 2, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 2, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1,
  1, 2, 1, 0, 1, 1, 1, 2, 1, 2, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 2, 0, 0, 0, 1, 2,
  0, 0, 1, 0, 0, 0, 1, 1,
];
const dailyNights = [
  3, 10, 9, 7, 13, 8, 9, 12, 10, 13, 18, 13, 11, 6, 10, 15, 19, 16, 13, 15, 12,
  10, 8, 14, 13, 8, 10, 11, 12, 15, 16, 19, 9, 11, 9, 11, 13, 18, 16, 16, 15,
  13, 10, 9, 20, 23, 8, 18, 22, 24, 18, 19, 19, 22, 17, 19, 15, 21, 15, 16,
];

// 오늘과 어제를 3시간씩 나눈 기록이다. 어제도 오늘처럼 18시까지만 비교한다.
// 오늘을 더하면 12월 8일 값이 된다. 어제는 18시 뒤에 예약 3건(취소 1건)이
// 더 있어서 12월 7일 값이 조금 크다.
const hours = ["0~3시", "3~6시", "6~9시", "9~12시", "12~15시", "15~18시"];
const today = {
  bookings: [1, 1, 1, 3, 2, 2],
  cancels: [0, 0, 0, 1, 0, 0],
  nights: [2, 1, 2, 4, 3, 4],
};
const yesterday = {
  bookings: [1, 1, 1, 2, 2, 1],
  cancels: [0, 0, 0, 0, 0, 0],
  nights: [1, 2, 2, 3, 3, 1],
};

export const lodgePeriods: readonly MetricPeriod<LodgePeriod>[] = [
  {
    value: "today",
    label: "오늘",
    comparison: "어제 같은 시간",
    basis: "12월 8일 0시부터 18시까지를 어제 같은 시간과 비교해요.",
  },
  {
    value: "week",
    label: "7일",
    comparison: "직전 7일",
    basis:
      "12월 2일부터 8일까지를 직전 7일인 11월 25일부터 12월 1일까지와 비교해요.",
  },
  {
    value: "month",
    label: "30일",
    comparison: "직전 30일",
    basis:
      "11월 9일부터 12월 8일까지를 직전 30일인 10월 10일부터 11월 8일까지와 비교해요.",
  },
];

function dayLabel(day: number) {
  const date = new Date((firstDay + day) * dayMs);
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
}

function days(start: number, count: number): Slot[] {
  return Array.from({ length: count }, (_, i) => ({
    label: dayLabel(start + i),
    bookings: dailyBookings[start + i],
    cancels: dailyCancels[start + i],
    nights: dailyNights[start + i],
  }));
}

function blocks(record: typeof today): Slot[] {
  return hours.map((label, i) => ({
    label,
    bookings: record.bookings[i],
    cancels: record.cancels[i],
    nights: record.nights[i],
  }));
}

function total(slots: readonly Slot[]): Tally {
  return slots.reduce(
    (sum, slot) => ({
      bookings: sum.bookings + slot.bookings,
      cancels: sum.cancels + slot.cancels,
      nights: sum.nights + slot.nights,
    }),
    { bookings: 0, cancels: 0, nights: 0 },
  );
}

// 소수 첫째 자리까지 반올림해 둔다. 변화율도 화면에 보이는 값으로 계산된다.
const tenth = (value: number) => Math.round(value * 10) / 10;

const measures: readonly Measure[] = [
  {
    id: "bookings",
    label: "예약 수",
    unit: "건",
    better: "up",
    read: (tally) => tally.bookings,
  },
  {
    id: "revenue",
    label: "매출",
    unit: "원",
    better: "up",
    // 1박 12만 원으로 셈하고 취소한 예약은 넣지 않는다.
    read: (tally) => tally.nights * nightly,
  },
  {
    id: "nights",
    label: "평균 숙박일",
    unit: "박",
    better: "up",
    read: (tally) => tenth(tally.nights / (tally.bookings - tally.cancels)),
  },
  {
    id: "cancel",
    label: "취소율",
    unit: "%",
    better: "down",
    change: "points",
    read: (tally) => tenth((tally.cancels / tally.bookings) * 100),
  },
];

function build(current: readonly Slot[], previous: readonly Slot[]) {
  const now = total(current);
  const before = total(previous);
  return measures.map(({ read, ...measure }): PeriodMetric => ({
    ...measure,
    value: read(now),
    previous: read(before),
    trend: current.map((slot): TrendPoint => ({
      label: slot.label,
      value: read(slot),
    })),
  }));
}

// 12월 8일은 60일 가운데 마지막 날(59번째)이다.
const byPeriod = new Map<LodgePeriod, readonly PeriodMetric[]>([
  ["today", build(blocks(today), blocks(yesterday))],
  ["week", build(days(53, 7), days(46, 7))],
  ["month", build(days(30, 30), days(0, 30))],
]);

export function lodgeMetrics(period: LodgePeriod) {
  return byPeriod.get(period) ?? [];
}
