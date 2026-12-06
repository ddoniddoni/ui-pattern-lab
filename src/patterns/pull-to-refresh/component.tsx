"use client";

import { ArrowDown, Check, CircleAlert, RefreshCw } from "lucide-react";
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import "./pull-to-refresh.css";

const threshold = 88;
const indicators = {
  idle: { icon: ArrowDown, text: "아래로 당겨 새로고침" },
  pulling: { icon: RefreshCw, text: "조금 더 당겨주세요" },
  ready: { icon: RefreshCw, text: "놓으면 새로고침" },
  loading: { icon: RefreshCw, text: "새로고침 중" },
  success: { icon: Check, text: "새로고침 완료" },
  error: { icon: CircleAlert, text: "새로고침 실패. 다시 시도하세요." },
};

type Phase = "idle" | "loading" | "success" | "error";
type Gesture = {
  x: number;
  y: number;
  distance: number;
};

type Props = {
  label: string;
  header: ReactNode;
  children: ReactNode;
  onRefresh: (signal: AbortSignal) => Promise<void>;
};

export function PullToRefresh({ label, header, children, onRefresh }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const request = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [distance, setDistance] = useState(0);
  const progress = Math.min(distance / threshold, 1);
  const state = distance === 0 ? phase : progress === 1 ? "ready" : "pulling";
  const busy = phase === "loading";
  const { icon: Icon, text } = indicators[state];
  // 기준선을 넘으면 저항을 늘려 목록이 손끝을 따라 멀리 밀리지 않게 한다.
  const offset = busy
    ? 24
    : 54 * progress + Math.min(24, Math.max(0, distance - threshold) * 0.12);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (phase !== "success") return;
    const timer = window.setTimeout(() => setPhase("idle"), 1800);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function cancel() {
    gesture.current = null;
    setDistance(0);
  }

  async function refresh() {
    if (request.current) return;
    cancel();
    const controller = new AbortController();
    request.current = controller;
    setPhase("loading");
    if (viewport.current) viewport.current.scrollTop = 0;
    try {
      await onRefresh(controller.signal);
      if (!controller.signal.aborted) setPhase("success");
    } catch {
      if (!controller.signal.aborted) setPhase("error");
    } finally {
      request.current = null;
    }
  }

  function begin(x: number, y: number) {
    if (request.current || !viewport.current || viewport.current.scrollTop > 0)
      return;
    gesture.current = { x, y, distance: 0 };
  }

  function move(x: number, y: number) {
    const start = gesture.current;
    if (!start) return false;
    const dy = y - start.y;
    if (start.distance === 0 && (dy <= 0 || Math.abs(x - start.x) > dy)) {
      cancel();
      return false;
    }
    start.distance = Math.max(0, dy);
    setDistance(start.distance);
    return true;
  }

  function release() {
    if ((gesture.current?.distance ?? 0) >= threshold) void refresh();
    else cancel();
  }

  // 브라우저의 세로 스크롤을 유지하고 맨 위에서 시작한 아래 방향 제스처만 가로챈다.
  const moveTouch = useEffectEvent(move);
  const endTouch = useEffectEvent(release);
  useEffect(() => {
    const list = viewport.current;
    if (!list) return;
    function start(event: TouchEvent) {
      if (event.touches.length !== 1) return cancel();
      const touch = event.touches[0];
      begin(touch.clientX, touch.clientY);
    }
    function drag(event: TouchEvent) {
      if (!gesture.current) return;
      if (!event.cancelable || event.touches.length !== 1) return cancel();
      const touch = event.touches[0];
      if (moveTouch(touch.clientX, touch.clientY)) event.preventDefault();
    }
    list.addEventListener("touchstart", start, { passive: true });
    list.addEventListener("touchmove", drag, { passive: false });
    list.addEventListener("touchend", endTouch);
    list.addEventListener("touchcancel", cancel);
    return () => {
      list.removeEventListener("touchstart", start);
      list.removeEventListener("touchmove", drag);
      list.removeEventListener("touchend", endTouch);
      list.removeEventListener("touchcancel", cancel);
    };
  }, []);

  return (
    <section className="refresh-panel" data-state={state}>
      <div className="refresh-header">
        {header}
        <button
          className="refresh-button"
          type="button"
          aria-label={phase === "error" ? "새로고침 다시 시도" : "새로고침"}
          aria-disabled={busy}
          onClick={refresh}
        >
          <RefreshCw size={19} aria-hidden />
        </button>
      </div>
      <div
        className="refresh-viewport"
        role="region"
        aria-label={label}
        tabIndex={0}
        ref={viewport}
        onPointerDown={(event) => {
          if (
            !event.isPrimary ||
            event.pointerType === "touch" ||
            event.button !== 0
          )
            return;
          if (
            (event.target as Element).closest(
              "button, a, input, textarea, select",
            )
          )
            return;
          begin(event.clientX, event.clientY);
          if (gesture.current)
            event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (
            event.pointerType !== "touch" &&
            event.currentTarget.hasPointerCapture(event.pointerId)
          )
            move(event.clientX, event.clientY);
        }}
        onPointerUp={(event) => {
          if (
            event.pointerType !== "touch" &&
            event.currentTarget.hasPointerCapture(event.pointerId)
          )
            release();
        }}
        onLostPointerCapture={(event) => {
          if (event.pointerType !== "touch") cancel();
        }}
        onPointerCancel={(event) => {
          if (event.pointerType !== "touch") cancel();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") cancel();
        }}
        onScroll={(event) => {
          if (gesture.current && event.currentTarget.scrollTop > 0) cancel();
        }}
      >
        <div
          className="refresh-track"
          style={{ transform: "translateY(" + offset + "px)" }}
        >
          <div
            className="refresh-indicator"
            role="status"
            style={{ transform: "translateY(" + -offset / 2 + "px)" }}
          >
            <span
              className="refresh-symbol"
              style={{
                backgroundImage:
                  "conic-gradient(currentColor " +
                  progress * 360 +
                  "deg, transparent 0)",
              }}
            >
              <Icon
                size={16}
                aria-hidden
                style={{ transform: "rotate(" + progress * 300 + "deg)" }}
              />
            </span>
            <span className="refresh-message">{text}</span>
          </div>
          <div aria-busy={busy}>{children}</div>
        </div>
      </div>
    </section>
  );
}
