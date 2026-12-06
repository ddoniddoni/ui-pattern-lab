"use client";

import { GripVertical } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import "./reorderable-list.css";

type Item = { id: string; label: string };
type Props<T extends Item> = {
  label: string;
  items: readonly T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number, order: readonly T[]) => ReactNode;
};

type Move = { from: number; to: number; offset?: number };
type Pointer = {
  id: number;
  from: number;
  start: number;
  clientY: number;
  dragging: boolean;
};

function reorder<T>(items: readonly T[], { from, to }: Move) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function positions(list: HTMLOListElement) {
  const top = list.getBoundingClientRect().top;
  return new Map(
    Array.from(list.children, (row) => [
      row.getAttribute("data-id"),
      row.getBoundingClientRect().top - top,
    ]),
  );
}

// 이동 애니메이션 중에는 행 대신 고정된 목록의 좌표로 목적지를 계산한다.
function revealSlot(list: HTMLOListElement, index: number) {
  const bounds = list.getBoundingClientRect();
  const step = bounds.height / list.children.length;
  const top = bounds.top + index * step;
  const overflow = top + step - window.innerHeight;
  if (top < 0) window.scrollBy(0, Math.floor(top));
  else if (overflow > 0) window.scrollBy(0, Math.ceil(overflow));
}

export function ReorderableList<T extends Item>({
  label,
  items,
  onChange,
  renderItem,
}: Props<T>) {
  const list = useRef<HTMLOListElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const before = useRef<ReturnType<typeof positions> | null>(null);
  const focusAfterMove = useRef<number | null>(null);
  const [move, setMove] = useState<Move | null>(null);
  const [message, setMessage] = useState("");
  const help = useId();
  const order = move ? reorder(items, move) : items;
  const indices = new Map(order.map((item, index) => [item.id, index]));

  // 움직이는 동안 DOM 순서를 유지하고, 놓는 순간의 화면 좌표에서 새 자리까지 이어 붙인다.
  useLayoutEffect(() => {
    const previous = before.current;
    const root = list.current;
    if (!previous || !root) return;
    before.current = null;
    if (focusAfterMove.current !== null) {
      root.children[focusAfterMove.current]
        ?.querySelector<HTMLButtonElement>(".reorder-handle")
        ?.focus({ preventScroll: true });
      revealSlot(root, focusAfterMove.current);
      focusAfterMove.current = null;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const top = root.getBoundingClientRect().top;
    for (const row of root.children) {
      const start = previous.get(row.getAttribute("data-id"));
      if (start === undefined) continue;
      const delta = start - (row.getBoundingClientRect().top - top);
      if (Math.abs(delta) < 1) continue;
      row.animate(
        [{ transform: "translateY(" + delta + "px)" }, { transform: "none" }],
        {
          duration: 230,
          easing: "cubic-bezier(0.2, 0.9, 0.32, 1.1)",
        },
      );
    }
  }, [items, move]);

  function finish(change: Move | null) {
    pointer.current = null;
    if (list.current && (change || move))
      before.current = positions(list.current);
    setMove(null);
    if (!change || change.from === change.to) {
      setMessage("순서 변경을 취소했어요.");
      return;
    }
    const { from, to } = change;
    focusAfterMove.current = to;
    setMessage(items[from].label + " 항목을 " + (to + 1) + "번째로 옮겼어요.");
    onChange(reorder(items, change));
  }

  function choose(index: number) {
    if (!move) {
      setMove({ from: index, to: index });
      return;
    }
    finish(index === move.from ? move : { from: move.from, to: index });
  }

  function navigate(event: KeyboardEvent, index: number) {
    if (event.key === "Escape") {
      if (move && list.current) revealSlot(list.current, move.from);
      if (move || pointer.current) finish(null);
      return;
    }
    if (event.key === "Enter" && event.repeat) event.preventDefault();
    if (pointer.current) return;
    const from = move?.from ?? index;
    const current = move?.to ?? index;
    const last = items.length - 1;
    const destinations: Record<string, number> = {
      ArrowUp: Math.max(0, current - 1),
      ArrowDown: Math.min(last, current + 1),
      Home: 0,
      End: last,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const to = destinations[event.key];
    if (list.current) revealSlot(list.current, to);
    setMove({ from, to });
  }

  function drag(y: number) {
    const root = list.current;
    const active = pointer.current;
    if (!root || !active) return;
    active.clientY = y;
    const rect = root.getBoundingClientRect();
    const distance = y - rect.top - active.start;
    if (!active.dragging && Math.abs(distance) < 4) return;
    active.dragging = true;
    const step = rect.height / items.length;
    const offset = Math.max(
      -active.from * step,
      Math.min((items.length - active.from - 1) * step, distance),
    );
    const next = {
      from: active.from,
      to: active.from + Math.round(offset / step),
      offset,
    };
    setMove(next);
    return next;
  }

  const dragging = move?.offset !== undefined;
  const scrollAtEdge = useEffectEvent(() => {
    const active = pointer.current;
    if (!active?.dragging || !list.current) return;
    const y = active.clientY;
    const edge = 44;
    const bounds = list.current.getBoundingClientRect();
    if (y < edge && bounds.top < 0)
      window.scrollBy(0, Math.max(-8, bounds.top));
    if (y > window.innerHeight - edge && bounds.bottom > window.innerHeight)
      window.scrollBy(0, Math.min(8, bounds.bottom - window.innerHeight));
  });
  const syncScroll = useEffectEvent(() => {
    if (pointer.current?.dragging) drag(pointer.current.clientY);
  });
  const cancel = useEffectEvent(() => {
    if (move || pointer.current) finish(null);
  });
  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, []);
  useEffect(() => {
    if (!dragging) return;
    let frame: number;
    function tick() {
      scrollAtEdge();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("scroll", syncScroll, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", syncScroll, true);
    };
  }, [dragging]);

  return (
    <div className="reorder-list">
      <p id={help} className="reorder-help">
        {move && !dragging
          ? move.from === move.to
            ? "옮길 위치의 손잡이를 누르세요."
            : "Enter로 확정하고 Esc로 취소하세요."
          : "손잡이를 끌거나 두 곳을 차례로 누르세요."}
        <span className="reorder-status">
          방향키로 이동하고 Enter 또는 Space로 확정하거나 Escape로 취소할 수
          있습니다.
        </span>
      </p>
      <ol
        aria-label={label}
        ref={list}
        data-moving={!!move}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget) &&
            (move || pointer.current)
          )
            finish(null);
        }}
      >
        {items.map((item, index) => {
          const selected = move?.from === index;
          const position = indices.get(item.id)!;
          const shift =
            selected && move.offset !== undefined
              ? move.offset + "px"
              : (position - index) * 100 + "%";
          return (
            <li
              key={item.id}
              data-id={item.id}
              data-selected={selected}
              data-dragging={selected && dragging}
              style={{
                transform: move ? "translateY(" + shift + ")" : undefined,
              }}
            >
              <div className="reorder-row">
                <div className="reorder-content">
                  {renderItem(item, position, order)}
                </div>
                <button
                  type="button"
                  className="reorder-handle"
                  aria-label={item.label + " 순서 변경"}
                  aria-describedby={help}
                  aria-pressed={selected}
                  aria-keyshortcuts="ArrowUp ArrowDown Home End Escape"
                  disabled={items.length < 2}
                  onPointerDown={(event) => {
                    if (
                      !event.isPrimary ||
                      event.button !== 0 ||
                      pointer.current ||
                      !list.current
                    )
                      return;
                    event.preventDefault();
                    event.currentTarget.focus({ preventScroll: true });
                    event.currentTarget.setPointerCapture(event.pointerId);
                    for (const row of list.current.children)
                      for (const animation of row.getAnimations())
                        animation.cancel();
                    pointer.current = {
                      id: event.pointerId,
                      from: index,
                      start:
                        event.clientY -
                        list.current.getBoundingClientRect().top,
                      clientY: event.clientY,
                      dragging: false,
                    };
                  }}
                  onPointerMove={(event) => {
                    if (pointer.current?.id === event.pointerId)
                      drag(event.clientY);
                  }}
                  onPointerUp={(event) => {
                    if (pointer.current?.id !== event.pointerId) return;
                    const change = drag(event.clientY);
                    pointer.current = null;
                    if (change) finish(change);
                    else choose(index);
                  }}
                  onLostPointerCapture={(event) => {
                    if (pointer.current?.id === event.pointerId) finish(null);
                  }}
                  onPointerCancel={() => finish(null)}
                  onContextMenu={(event) => event.preventDefault()}
                  onClick={(event) => {
                    if (!event.detail && !pointer.current) choose(index);
                  }}
                  onKeyDown={(event) => navigate(event, index)}
                >
                  <GripVertical size={21} aria-hidden />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="reorder-status" role="status">
        {move
          ? items[move.from].label +
            ", " +
            items.length +
            "개 중 " +
            (move.to + 1) +
            "번째"
          : message}
      </p>
    </div>
  );
}
