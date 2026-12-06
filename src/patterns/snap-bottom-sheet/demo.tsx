"use client";

import {
  BookOpen,
  BusFront,
  Check,
  ChevronDown,
  Coffee,
  Dumbbell,
  HeartPulse,
  House,
  LayoutGrid,
  PawPrint,
  ShoppingBag,
  Smartphone,
  Ticket,
  Utensils,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SnapBottomSheet, type SheetHeight } from "./component";

const expenses = [
  { name: "식비", icon: Utensils, color: "#367cf6", amount: 356000 },
  { name: "쇼핑", icon: ShoppingBag, color: "#9164e8", amount: 215000 },
  { name: "주거", icon: House, color: "#18aa92", amount: 176000 },
  { name: "교통", icon: BusFront, color: "#ee9436", amount: 128000 },
  { name: "문화생활", icon: Ticket, color: "#e36d87", amount: 94000 },
  { name: "통신", icon: Smartphone, color: "#4098cc", amount: 75000 },
  { name: "카페", icon: Coffee, color: "#bb794c", amount: 68000 },
  { name: "운동", icon: Dumbbell, color: "#719d35", amount: 60000 },
  { name: "반려동물", icon: PawPrint, color: "#dd7d45", amount: 48000 },
  { name: "의료", icon: HeartPulse, color: "#ee5c67", amount: 40000 },
  { name: "도서", icon: BookOpen, color: "#68768c", amount: 24000 },
];
const total = expenses.reduce((sum, item) => sum + item.amount, 0);
const all = { name: "전체", icon: LayoutGrid, color: "#367cf6", amount: total };
const won = (amount: number) => amount.toLocaleString("ko-KR") + "원";

export default function SnapBottomSheetDemo() {
  const [height, setHeight] = useState<SheetHeight>(55);
  const [selected, select] = useState(all);
  const trigger = useRef<HTMLButtonElement>(null);
  const share = Math.round((selected.amount / total) * 100);

  useEffect(() => {
    if (!height) trigger.current?.focus({ preventScroll: true });
  }, [height]);

  return (
    <section className="demo-surface spending-scene">
      <div className="spending-summary" inert={height !== 0}>
        <div className="spending-report">
          <div className="spending-title">
            <h2>이번 달 지출</h2>
            <button
              ref={trigger}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={height !== 0}
              aria-label={"카테고리 선택, 현재 " + selected.name}
              onClick={() => setHeight(55)}
            >
              {selected.name} <ChevronDown size={16} aria-hidden />
            </button>
          </div>
          <strong>{won(selected.amount)}</strong>
          <div className="spending-bar" aria-hidden>
            {expenses.map((item) => (
              <span
                key={item.name}
                style={{
                  flexGrow: item.amount,
                  background:
                    selected === all || selected === item
                      ? item.color
                      : undefined,
                }}
              />
            ))}
          </div>
          <p>
            {selected === all
              ? "전체 카테고리 " + expenses.length + "개"
              : "전체 지출의 " + share + "%"}
          </p>
          <ul>
            {expenses.map((item) => (
              <li key={item.name} data-selected={selected === item}>
                <span style={{ background: item.color }} />
                {item.name}
                <b>{won(item.amount)}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SnapBottomSheet
        title="카테고리 선택"
        height={height}
        onHeightChange={setHeight}
      >
        {[all, ...expenses].map((item) => (
          <button
            className="spending-option"
            key={item.name}
            type="button"
            aria-pressed={selected === item}
            onClick={() => {
              select(item);
              setHeight(0);
            }}
          >
            <span style={{ color: item.color }}>
              <item.icon size={19} aria-hidden />
            </span>
            {item.name}
            <b>{won(item.amount)}</b>
            {selected === item && (
              <Check size={19} strokeWidth={3} aria-hidden />
            )}
          </button>
        ))}
      </SnapBottomSheet>
    </section>
  );
}
