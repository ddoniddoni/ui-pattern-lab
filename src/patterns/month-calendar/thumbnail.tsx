import type { CSSProperties } from "react";

// 12월 1일부터 하루에 찬 객실 수. 6이면 만실이다.
const december = "2125631322562012356323466643456";
// 12월 1일이 화요일이라 첫 줄의 앞 두 칸은 지난달이다.
const lead = 2;
const picked = 24;
const days = Array.from({ length: 35 }, (_, slot) => {
  const date = slot - lead + 1;
  const outside = date < 1 || date > december.length;
  const booked = outside ? 0 : Number(december[date - 1]);
  return {
    id: `d${date}`,
    slot,
    label: date < 1 ? date + 30 : outside ? date - 31 : date,
    outside,
    picked: date === picked,
    full: booked === 6,
    dots: Math.ceil(booked / 2),
  };
});

export default function MonthCalendarScene() {
  return (
    <div className="mini-month">
      <b className="mini-month-title">2026년 12월</b>
      <span className="mini-month-grid">
        {days.map((day) => (
          <span
            key={day.id}
            className="mini-month-day"
            data-outside={day.outside || undefined}
            data-picked={day.picked || undefined}
            style={{ "--c": day.slot, "--n": day.dots } as CSSProperties}
          >
            {day.label}
            {day.full ? <em>만실</em> : <i />}
          </span>
        ))}
      </span>
      <span className="mini-month-list">
        <b>
          12월 24일 <em>만실</em>
        </b>
        <span data-tone="green">
          솔바람 <small>입실</small>
        </span>
        <span data-tone="blue">
          물소리 <small>연박</small>
        </span>
      </span>
    </div>
  );
}
