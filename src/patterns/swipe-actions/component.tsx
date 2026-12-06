"use client";

import { Ellipsis } from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import "./swipe-actions.css";

type Props = {
  label: string;
  children: ReactNode;
  actionLabel: string;
  actionIcon: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAction: () => void;
  ref?: Ref<HTMLButtonElement>;
};

type Gesture = {
  id: number;
  x: number;
  y: number;
  start: number;
  width: number;
};

const actionWidth = 72;

function measure(start: Gesture, x: number) {
  const distance = Math.min(
    start.width,
    Math.max(0, start.start + start.x - x),
  );
  return {
    distance,
    armed: distance >= Math.max(actionWidth * 2, start.width * 0.62),
  };
}

export function SwipeActions({
  label,
  children,
  actionLabel,
  actionIcon,
  open,
  onOpenChange,
  onAction,
  ref,
}: Props) {
  const actionId = useId();
  const row = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);
  const gesture = useRef<Gesture | null>(null);
  const moved = useRef(false);
  const [drag, setDrag] = useState<ReturnType<typeof measure> | null>(null);
  const offset = drag?.distance ?? (open ? actionWidth : 0);
  const dismiss = useEffectEvent(() => onOpenChange(false));

  useLayoutEffect(() => {
    if (open && focusOnOpen.current)
      action.current?.focus({ preventScroll: true });
    focusOnOpen.current = false;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function outside(event: globalThis.PointerEvent) {
      if (event.target instanceof Node && !row.current?.contains(event.target))
        dismiss();
    }
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [open]);

  function move(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (!start || event.pointerId !== start.id) return;
    if (!moved.current) {
      const dx = Math.abs(event.clientX - start.x);
      const dy = Math.abs(event.clientY - start.y);
      if (Math.max(dx, dy) < 6) return;
      moved.current = true;
      // 세로로 움직이기 시작한 제스처는 끝까지 페이지 스크롤에 맡긴다.
      if (dy > dx) {
        gesture.current = null;
        return;
      }
    }
    setDrag(measure(start, event.clientX));
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;
    setDrag(null);
    if (!moved.current || event.type !== "pointerup") return;
    const { distance, armed } = measure(start, event.clientX);
    if (armed) onAction();
    else onOpenChange(distance >= actionWidth / 2);
  }

  return (
    <div
      className="swipe-row"
      ref={row}
      data-dragging={!!drag}
      data-armed={drag?.armed ?? false}
      onBlur={(event) => {
        if (
          open &&
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          onOpenChange(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          if (open) action.current?.focus({ preventScroll: true });
          else {
            focusOnOpen.current = true;
            onOpenChange(true);
          }
        } else if (event.key === "Escape" || event.key === "ArrowRight") {
          if (!open && !gesture.current) return;
          gesture.current = null;
          setDrag(null);
          onOpenChange(false);
          event.currentTarget
            .querySelector("button")
            ?.focus({ preventScroll: true });
        } else return;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <button
        type="button"
        ref={ref}
        className="swipe-front"
        style={{ transform: "translateX(-" + offset + "px)" }}
        aria-expanded={open}
        aria-controls={actionId}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary || gesture.current) return;
          moved.current = false;
          const button = event.currentTarget;
          button.setPointerCapture(event.pointerId);
          gesture.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            start: open ? actionWidth : 0,
            width: button.offsetWidth,
          };
        }}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onClick={(event) => {
          if (event.detail !== 0 && moved.current) return;
          focusOnOpen.current = !open && event.detail === 0;
          onOpenChange(!open);
        }}
      >
        {children}
        <Ellipsis size={20} aria-hidden />
      </button>
      <button
        type="button"
        ref={action}
        className="swipe-action"
        id={actionId}
        style={{
          width: Math.max(actionWidth, offset),
          transform: "translateX(" + Math.max(0, actionWidth - offset) + "px)",
        }}
        aria-label={label + " " + actionLabel}
        aria-hidden={!open}
        disabled={!open}
        onClick={onAction}
      >
        {actionIcon}
        <span>
          {drag?.armed ? "놓으면 " : ""}
          {actionLabel}
        </span>
      </button>
    </div>
  );
}
