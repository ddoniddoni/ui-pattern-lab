"use client";

import {
  Coffee,
  Droplets,
  Footprints,
  ListChecks,
  PersonStanding,
  Undo2,
} from "lucide-react";
import { useState } from "react";
import { ReorderableList } from "./component";

const routine = [
  { id: "water", label: "물 한 잔", minutes: 5, icon: Droplets, tone: "blue" },
  {
    id: "stretch",
    label: "스트레칭",
    minutes: 10,
    icon: PersonStanding,
    tone: "violet",
  },
  {
    id: "walk",
    label: "가벼운 산책",
    minutes: 20,
    icon: Footprints,
    tone: "mint",
  },
  {
    id: "breakfast",
    label: "아침 식사",
    minutes: 20,
    icon: Coffee,
    tone: "orange",
  },
  {
    id: "plan",
    label: "할 일 정리",
    minutes: 5,
    icon: ListChecks,
    tone: "pink",
  },
];

function startTime(order: readonly (typeof routine)[number][], index: number) {
  const minutes = order
    .slice(0, index)
    .reduce((sum, item) => sum + item.minutes, 7 * 60);
  return (
    String(Math.floor(minutes / 60)).padStart(2, "0") +
    ":" +
    String(minutes % 60).padStart(2, "0")
  );
}

export default function ReorderableListDemo() {
  const [items, setItems] = useState(routine);
  const [previous, setPrevious] = useState<typeof routine | null>(null);

  return (
    <section className="demo-surface routine-scene">
      <div className="routine-card">
        <div className="routine-header">
          <h2>아침 루틴</h2>
          <button
            type="button"
            disabled={!previous}
            onClick={() => {
              if (previous) setItems(previous);
              setPrevious(null);
            }}
          >
            <Undo2 size={16} aria-hidden />
            되돌리기
          </button>
        </div>
        <ReorderableList
          label="아침 루틴"
          items={items}
          onChange={(next) => {
            setPrevious(items);
            setItems(next);
          }}
          renderItem={({ label, icon: Icon, minutes, tone }, index, order) => (
            <div className="routine-step">
              <span data-tone={tone}>
                <Icon size={20} aria-hidden />
              </span>
              <div>
                <strong>{label}</strong>
                <small>{minutes}분</small>
              </div>
              <time>{startTime(order, index)}</time>
            </div>
          )}
        />
      </div>
    </section>
  );
}
