// 날짜를 UTC 기준 일수로 다루면 서머타임 전환일에도 하루 차이가 1이다.
const dayMs = 86_400_000;
export const asDate = (day: number) => new Date(day * dayMs);

export function localDay() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs;
}

export function monthStart(day: number, offset = 0) {
  const date = asDate(day);
  return (
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1) / dayMs
  );
}

export function shiftMonth(day: number, offset: number) {
  return Math.min(
    monthStart(day, offset) + asDate(day).getUTCDate() - 1,
    monthStart(day, offset + 1) - 1,
  );
}
