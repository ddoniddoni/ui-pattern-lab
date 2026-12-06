"use client";

import {
  Archive,
  ArrowLeft,
  CalendarClock,
  CircleCheck,
  Coins,
  PackageCheck,
  Undo2,
} from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { SwipeActions } from "./component";

const notices = [
  {
    title: "배송 완료",
    description: "주문한 책이 도착했어요",
    icon: PackageCheck,
    tone: "blue",
  },
  {
    title: "포인트 적립",
    description: "1,200P를 받았어요",
    icon: Coins,
    tone: "gold",
  },
  {
    title: "자동이체 예정",
    description: "내일 19,000원이 나가요",
    icon: CalendarClock,
    tone: "purple",
  },
];

export default function SwipeActionsDemo() {
  const [opened, setOpened] = useState<string | null>(null);
  const [archived, setArchived] = useState<string[]>([]);
  const undoButton = useRef<HTMLButtonElement>(null);
  const lastRow = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef<HTMLButtonElement>(null);
  const last = archived.at(-1);
  const count = notices.length - archived.length;

  useLayoutEffect(() => {
    const target = restoreFocus.current ?? undoButton.current;
    target?.focus({ preventScroll: true });
    restoreFocus.current = null;
  }, [archived]);

  function undo() {
    restoreFocus.current = lastRow.current;
    setOpened(null);
    setArchived((current) => current.slice(0, -1));
  }

  return (
    <section className="demo-surface inbox-scene">
      <div className="inbox">
        <h2>
          새 알림 <span>{count}</span>
        </h2>
        <div className="inbox-list">
          <ul aria-label="새 알림">
            {notices.map(({ title, description, icon: Icon, tone }) => {
              const hidden = archived.includes(title);
              return (
                <li key={title} inert={hidden} data-archived={hidden}>
                  <SwipeActions
                    ref={last === title ? lastRow : undefined}
                    label={title}
                    actionIcon={<Archive size={21} aria-hidden />}
                    actionLabel="보관"
                    open={opened === title}
                    onOpenChange={(open) => setOpened(open ? title : null)}
                    onAction={() => {
                      setOpened(null);
                      setArchived((current) => [...current, title]);
                    }}
                  >
                    <span className="inbox-icon" data-tone={tone}>
                      <Icon size={22} aria-hidden />
                    </span>
                    <span className="inbox-text">
                      <strong>{title}</strong>
                      <span>{description}</span>
                    </span>
                  </SwipeActions>
                </li>
              );
            })}
          </ul>
          {count === 0 && (
            <div className="inbox-empty">
              <CircleCheck size={34} aria-hidden />
              모든 알림을 보관했어요
            </div>
          )}
        </div>
        <div className="inbox-feedback" data-active={!!last}>
          {!last && <ArrowLeft size={17} aria-hidden />}
          <p role="status">
            {last ? last + " 알림을 보관했어요" : "왼쪽으로 밀어 보관하세요"}
          </p>
          {last && (
            <button type="button" ref={undoButton} onClick={undo}>
              <Undo2 size={16} aria-hidden />
              되돌리기
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
