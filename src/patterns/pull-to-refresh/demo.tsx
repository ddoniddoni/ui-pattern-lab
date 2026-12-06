"use client";

import {
  Bike,
  BookOpen,
  BusFront,
  CalendarCheck,
  Coffee,
  Footprints,
  Gift,
  ShoppingBag,
  ShoppingBasket,
  Store,
  Ticket,
  Utensils,
} from "lucide-react";
import { useState } from "react";
import { PullToRefresh } from "./component";

const history = [
  { name: "오늘의 출석", icon: CalendarCheck, tone: "blue", value: 50 },
  { name: "카페 결제", icon: Coffee, tone: "amber", value: -1500 },
  { name: "만 보 걷기", icon: Footprints, tone: "mint", value: 100 },
  { name: "장보기 적립", icon: ShoppingBasket, tone: "violet", value: 320 },
  { name: "버스 이용", icon: BusFront, tone: "blue", value: 30 },
  { name: "동네 서점", icon: BookOpen, tone: "amber", value: -2000 },
  { name: "자전거 타기", icon: Bike, tone: "mint", value: 80 },
  { name: "편의점 결제", icon: Store, tone: "blue", value: -600 },
  { name: "점심 식사", icon: Utensils, tone: "amber", value: 120 },
  { name: "영화 예매", icon: Ticket, tone: "violet", value: 240 },
];
const rewards = [
  { name: "행운의 포인트", icon: Gift, tone: "violet", value: 120 },
  { name: "쇼핑 적립", icon: ShoppingBag, tone: "blue", value: 350 },
  { name: "산책 미션", icon: Footprints, tone: "mint", value: 60 },
  { name: "카페 적립", icon: Coffee, tone: "amber", value: 45 },
];
const times = [
  "5분 전",
  "12분 전",
  "28분 전",
  "1시간 전",
  "3시간 전",
  "5시간 전",
  "어제",
  "어제",
  "2일 전",
  "2일 전",
];
const points = (value: number) => value.toLocaleString("ko-KR") + " P";

export default function PullToRefreshDemo() {
  const [account, setAccount] = useState({
    balance: 12480,
    entries: history.map((entry, index) => ({
      ...entry,
      id: -index,
      time: times[index],
    })),
  });

  async function loadNext(signal: AbortSignal) {
    await new Promise<void>((resolve) => {
      const timer = window.setTimeout(resolve, 850);
      signal.addEventListener(
        "abort",
        () => {
          window.clearTimeout(timer);
          resolve();
        },
        { once: true },
      );
    });
    if (signal.aborted) return;
    setAccount(({ balance, entries }) => {
      const id = entries[0].id + 1;
      const next = rewards[(id - 1) % rewards.length];
      return {
        balance: balance + next.value,
        entries: [{ ...next, id, time: "방금" }, ...entries.slice(0, -1)],
      };
    });
  }

  return (
    <div className="demo-surface rewards-scene">
      <PullToRefresh
        label="포인트 내역"
        onRefresh={loadNext}
        header={
          <div className="rewards-balance">
            <span aria-hidden>P</span>
            <div>
              <h2>보유 포인트</h2>
              <strong>{points(account.balance)}</strong>
            </div>
          </div>
        }
      >
        <ul className="rewards-list">
          {account.entries.map(
            ({ id, name, icon: Icon, tone, value, time }, index) => (
              <li key={id} data-new={index === 0 && id > 0}>
                <span className="rewards-icon" data-tone={tone}>
                  <Icon size={20} aria-hidden />
                </span>
                <div>
                  {name}
                  <small>{time}</small>
                </div>
                <b data-earned={value > 0}>
                  {value > 0 ? "+" : ""}
                  {points(value)}
                </b>
              </li>
            ),
          )}
        </ul>
      </PullToRefresh>
    </div>
  );
}
