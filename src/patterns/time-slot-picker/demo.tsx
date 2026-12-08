"use client";

import { CalendarCheck } from "lucide-react";
import { useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { TimeSlotPicker, type SlotDay, type TimeSlot } from "./component";
import { formatRange, formatTime, slotStates } from "./slot-time";

// 날짜는 UTC 일수로 계산해 서버와 브라우저가 같은 화면을 그린다.
const dayMs = 86_400_000;
const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
const today = Date.UTC(2026, 11, 8) / dayMs;
const weekday = new Date(today * dayMs).getUTCDay();
const nextMonday = today + ((8 - weekday) % 7 || 7);
const step = 30;
const purpose = "상담";

const days: SlotDay[] = Array.from({ length: 5 }, (_, offset) => {
  const date = new Date((nextMonday + offset) * dayMs);
  const name = weekdays[date.getUTCDay()];
  return {
    id: date.toISOString().slice(0, 10),
    name: `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 ${name}요일`,
    weekday: name,
    date: String(date.getUTCDate()),
  };
});

// 오전 10시부터 낮 12시, 오후 1시부터 5시까지 상담한다.
const hours = [
  [600, 720],
  [780, 1020],
];

// 요일마다 이미 찬 칸. 고정 표라서 새로 고쳐도 같은 칸이 마감이다.
const closures = [
  { day: 0, times: ["10:00", "13:30", "14:00", "16:00"], reason: "다른 상담" },
  { day: 1, times: ["11:00", "14:30", "15:00"], reason: "다른 상담" },
  { day: 2, times: ["10:30", "13:00", "15:00", "16:30"], reason: "다른 상담" },
  { day: 3, times: ["10:00", "10:30", "11:00", "11:30"], reason: "기계 점검" },
  { day: 3, times: ["15:30"], reason: "다른 상담" },
  { day: 4, times: ["13:00", "13:30", "14:00", "14:30"], reason: "납품 준비" },
];

function toMinutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function buildSlots(offset: number): TimeSlot[] {
  const closed = new Map<number, string>();
  for (const closure of closures) {
    if (closure.day !== offset) continue;
    for (const time of closure.times) {
      closed.set(toMinutes(time), closure.reason);
    }
  }
  return hours.flatMap(([from, to]) =>
    Array.from({ length: (to - from) / step }, (_, index) => {
      const start = from + index * step;
      const reason = closed.get(start);
      return { start, end: start + step, available: !reason, reason };
    }),
  );
}

const table = new Map(
  days.map((day, offset) => [day.id, buildSlots(offset)] as const),
);
const slotsFor = (day: string) => table.get(day) ?? [];

const lengths = [
  { value: "short", slots: 1, label: "30분", detail: "견적과 일정 확인" },
  { value: "long", slots: 2, label: "1시간", detail: "시안과 종이 함께 보기" },
] as const;

type Length = (typeof lengths)[number]["value"];

type Booking = { day: string; time: string; length: string };

function Done({
  booking,
  headingRef,
  onAgain,
}: {
  booking: Booking;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onAgain: () => void;
}) {
  return (
    <div className="slot-done">
      <span className="slot-done-icon">
        <CalendarCheck size={24} strokeWidth={2} aria-hidden />
      </span>
      <h3 ref={headingRef} tabIndex={-1}>
        상담 신청을 받았어요
      </h3>
      <dl>
        <div>
          <dt>날짜</dt>
          <dd>{booking.day}</dd>
        </div>
        <div>
          <dt>시간</dt>
          <dd>{booking.time}</dd>
        </div>
        <div>
          <dt>상담</dt>
          <dd>{booking.length} 대량 주문 상담</dd>
        </div>
      </dl>
      <p className="slot-disclaimer">
        예제라서 실제로 예약하거나 안내 문자를 보내지 않아요.
      </p>
      <button type="button" className="slot-again" onClick={onAgain}>
        다시 고르기
      </button>
    </div>
  );
}

export default function TimeSlotPickerDemo() {
  const [day, setDay] = useState(days[0].id);
  const [start, setStart] = useState<number | null>(null);
  const [length, setLength] = useState<Length>("short");
  const [error, setError] = useState<string>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const submit = useRef<HTMLButtonElement>(null);
  const option = lengths.find((item) => item.value === length) ?? lengths[0];

  // 1시간으로 바꿨는데 고른 칸 뒤가 막혀 있으면 선택을 지우고 까닭을 알린다.
  function changeLength(next: Length) {
    setLength(next);
    setError(undefined);
    if (start === null) return;
    const slots = lengths.find((item) => item.value === next)?.slots ?? 1;
    const state = slotStates(slotsFor(day), slots, purpose).find(
      (item) => item.start === start,
    );
    if (state?.status === "blocked") {
      setStart(null);
      setError(state.problem);
    }
  }

  function book() {
    if (start === null) {
      setError("시작 시각을 먼저 골라 주세요");
      return;
    }
    const current = days.find((item) => item.id === day) ?? days[0];
    const next = {
      day: current.name,
      time: formatRange(start, start + option.slots * step, formatTime),
      length: option.label,
    };
    flushSync(() => {
      setBooking(next);
      setAnnouncement(`상담 신청을 확정했어요. ${next.day} ${next.time}`);
    });
    doneHeading.current?.focus();
  }

  function again() {
    flushSync(() => {
      setBooking(null);
      setAnnouncement("");
    });
    submit.current?.focus();
  }

  return (
    <section className="demo-surface slot-scene">
      <div className="slot-card">
        <div className="slot-head">
          <p className="slot-eyebrow">골목 인쇄소</p>
          <h2>대량 주문 상담 예약</h2>
          <p className="slot-lead">
            다음 주 평일에 30분 단위로 상담해요. 낮 12시부터 1시까지는
            점심시간이에요.
          </p>
        </div>
        {booking ? (
          <Done booking={booking} headingRef={doneHeading} onAgain={again} />
        ) : (
          <>
            <fieldset className="slot-length">
              <legend>상담 시간</legend>
              <div className="slot-length-options">
                {lengths.map((item) => (
                  <label key={item.value} className="slot-length-option">
                    <input
                      type="radio"
                      name="consult-length"
                      value={item.value}
                      aria-label={`${item.label}, ${item.detail}`}
                      checked={length === item.value}
                      onChange={() => changeLength(item.value)}
                    />
                    <b>{item.label}</b>
                    <small>{item.detail}</small>
                  </label>
                ))}
              </div>
            </fieldset>
            <TimeSlotPicker
              dayLabel="상담 날짜"
              timeLabel="시작 시각"
              days={days}
              day={day}
              onDayChange={(next) => {
                setDay(next);
                setError(undefined);
              }}
              slots={slotsFor}
              value={start}
              onChange={(next) => {
                setStart(next);
                setError(undefined);
              }}
              duration={option.slots}
              purpose={purpose}
              hint={
                option.slots > 1
                  ? "1시간 상담은 30분 칸 두 개가 이어서 비어 있어야 해요"
                  : "마감된 칸은 방향키가 건너뛰어요"
              }
              error={error}
            />
            <button
              ref={submit}
              type="button"
              className="slot-submit"
              onClick={book}
            >
              이 시간으로 상담 신청
            </button>
            <p className="slot-disclaimer">예제라서 실제로 예약하지 않아요.</p>
          </>
        )}
        <p className="slot-live" role="status">
          {announcement}
        </p>
      </div>
    </section>
  );
}
