"use client";

import { Coffee, Music2, ShoppingBag, TrainFront } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { SelectionMenu } from "./component";

const sortOptions = [
  { value: "latest", label: "최신순" },
  { value: "oldest", label: "오래된순" },
  { value: "highest", label: "높은 금액순" },
  { value: "lowest", label: "낮은 금액순" },
] as const;

type Order = (typeof sortOptions)[number]["value"];

const payments = [
  {
    name: "카페 모아",
    time: "12.07 14:32",
    amount: 4500,
    icon: Coffee,
    category: "cafe",
  },
  {
    name: "동네 마트",
    time: "12.07 11:18",
    amount: 32100,
    icon: ShoppingBag,
    category: "store",
  },
  {
    name: "지하철",
    time: "12.07 08:45",
    amount: 1550,
    icon: TrainFront,
    category: "transit",
  },
  {
    name: "음악 구독",
    time: "12.06 18:20",
    amount: 10900,
    icon: Music2,
    category: "music",
  },
];

function orderedPayments(order: Order) {
  switch (order) {
    case "latest":
      return payments;
    case "oldest":
      return [...payments].reverse();
    case "highest":
      return [...payments].sort((a, b) => b.amount - a.amount);
    case "lowest":
      return [...payments].sort((a, b) => a.amount - b.amount);
  }
}

export default function SelectionMenuDemo() {
  const [order, setOrder] = useState<Order>("latest");
  const list = useRef<HTMLOListElement>(null);
  const positions = useRef(new Map<Element, number>());

  function sort(next: Order) {
    if (
      list.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      for (const row of list.current.children) {
        positions.current.set(row, row.getBoundingClientRect().top);
        row.getAnimations().forEach((animation) => animation.cancel());
      }
    }
    setOrder(next);
  }

  useLayoutEffect(() => {
    for (const [row, previous] of positions.current) {
      const distance = previous - row.getBoundingClientRect().top;
      if (distance)
        row.animate(
          [
            { transform: "translateY(" + distance + "px)" },
            { transform: "none" },
          ],
          { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" },
        );
    }
    positions.current.clear();
  }, [order]);

  return (
    <section className="demo-surface payments-scene">
      <div className="payments">
        <div className="payments-header">
          <h2>결제 내역</h2>
          <SelectionMenu
            label="정렬 기준"
            options={sortOptions}
            value={order}
            onChange={sort}
          />
        </div>
        <ol ref={list} aria-label="결제 내역">
          {orderedPayments(order).map(
            ({ name, time, amount, icon: Icon, category }) => (
              <li key={name}>
                <span className="payment-icon" data-category={category}>
                  <Icon size={21} aria-hidden />
                </span>
                <div>
                  <strong>{name}</strong>
                  <span className="payment-time">{time}</span>
                </div>
                <strong>{amount.toLocaleString("ko-KR")}원</strong>
              </li>
            ),
          )}
        </ol>
      </div>
    </section>
  );
}
