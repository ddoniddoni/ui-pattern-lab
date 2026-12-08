"use client";

import { useState } from "react";
import {
  MonthCalendar,
  type CalendarDay,
  type CalendarEvent,
  type DaySummary,
} from "./component";
import { dateOf, toDay, toIso, weekdayOf } from "./calendar";

// 기준일을 고정해 서버와 브라우저가 같은 달력을 그린다.
const today = "2026-12-08";
const rooms = ["솔바람", "물소리", "다락방", "별채", "자작나무", "이끼정원"];
const guests = [
  "김하늘",
  "이도윤",
  "박서아",
  "최민준",
  "정하린",
  "강지호",
  "윤서연",
  "임태오",
  "한유나",
  "오지안",
  "서준우",
  "신다온",
];
// 12월 1일부터 31일까지 하루에 찬 객실 수. 6이면 만실이다.
const december = "2125631322562012356323466643456";
// 다른 달은 일요일부터 토요일까지 요일마다 찬 객실 수를 쓴다.
const weekdayRooms = [2, 1, 1, 2, 2, 4, 5];
// 한 손님이 이어서 묵는 가장 긴 밤 수
const longestStay = 3;
const firstNight = toDay("2026-11-01");
const lastNight = toDay("2027-02-28");

function bookedRooms(day: number) {
  if (toIso(day).startsWith("2026-12")) {
    return Number(december[dateOf(day) - 1]);
  }
  const quiet = dateOf(day) % 3 === 0 ? 1 : 0;
  return Math.max(0, weekdayRooms[weekdayOf(day)] - quiet);
}

function booking(
  day: number,
  room: number,
  night: number,
  stay: number,
): CalendarEvent {
  const date = toIso(day);
  const party = `${guests[stay % guests.length]} 님 ${2 + (stay % 3)}명`;
  const first = night === 1;
  return {
    id: `${date}-${room}`,
    date,
    title: rooms[room],
    detail: first ? party : `${party}, ${night}박째`,
    kind: first ? "입실" : "연박",
    tone: first ? "green" : "blue",
  };
}

// 방마다 이어진 밤을 한 숙박으로 묶고, 세 밤을 넘으면 다음 손님으로 나눈다.
function buildBookings() {
  const events: CalendarEvent[] = [];
  const nights = rooms.map(() => 0);
  const stays = rooms.map(() => 0);
  let stayCount = 0;
  for (let day = firstNight; day <= lastNight; day++) {
    const booked = bookedRooms(day);
    for (let room = 0; room < rooms.length; room++) {
      if (room >= booked) {
        nights[room] = 0;
        continue;
      }
      nights[room] = nights[room] === longestStay ? 1 : nights[room] + 1;
      if (nights[room] === 1) {
        stays[room] = stayCount;
        stayCount += 1;
      }
      events.push(booking(day, room, nights[room], stays[room]));
    }
  }
  return events;
}

const bookings = buildBookings();
const decemberRooms = [...december].map(Number);
const fullDays = decemberRooms.filter((count) => count === rooms.length);
const roomNights = decemberRooms.reduce((sum, count) => sum + count, 0);
const occupancy = Math.round(
  (roomNights / (decemberRooms.length * rooms.length)) * 100,
);

function summarize({ events }: CalendarDay): DaySummary {
  const left = rooms.length - events.length;
  if (left <= 0) return { text: "만실", tone: "alert" };
  const summary = { text: `남은 객실 ${left}`, short: `${left}실 남음` };
  return left === 1 ? { ...summary, tone: "notice" } : summary;
}

export default function MonthCalendarDemo() {
  const [month, setMonth] = useState("2026-12");
  const [selected, setSelected] = useState<string | null>(today);

  return (
    <section className="demo-surface month-scene">
      <div className="month-card">
        <p className="month-eyebrow">물안개 산장 객실 예약 현황</p>
        <h2>날짜를 골라 그날의 예약을 확인하세요</h2>
        <dl className="month-summary">
          <div>
            <dt>객실</dt>
            <dd>{rooms.length}실</dd>
          </div>
          <div>
            <dt>12월 만실</dt>
            <dd>{fullDays.length}일</dd>
          </div>
          <div>
            <dt>12월 객실 이용률</dt>
            <dd>{occupancy}%</dd>
          </div>
        </dl>
        <MonthCalendar
          month={month}
          events={bookings}
          selected={selected}
          onSelect={setSelected}
          onMonthChange={setMonth}
          summarize={summarize}
          today={today}
          noun="예약"
          emptyText="이날은 예약이 없어요"
        />
        <small className="month-note">
          예제 데이터라서 실제 예약과 관계없어요. 칸마다 객실 여섯 개 가운데
          남은 수를 보여 주고, 다 차면 만실로 적어요.
        </small>
      </div>
    </section>
  );
}
