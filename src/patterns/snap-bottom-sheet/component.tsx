"use client";

import { X } from "lucide-react";
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import "./snap-bottom-sheet.css";

const stops = [0, 25, 55, 90] as const;
export type SheetHeight = (typeof stops)[number];

type Drag = {
  startY: number;
  startHeight: number;
  containerHeight: number;
  sampleY: number;
  sampleTime: number;
  velocity: number;
  moved: boolean;
};

function heightAt(drag: Drag, y: number) {
  const pixels = drag.startHeight + drag.startY - y;
  return Math.max(0, Math.min(90, (pixels / drag.containerHeight) * 100));
}

function destination(drag: Drag, y: number, time: number) {
  const distance = drag.startY - y;
  if (
    time - drag.sampleTime < 100 &&
    Math.abs(distance) >= 24 &&
    Math.abs(drag.velocity) > 0.75
  ) {
    return drag.velocity > 0 ? 90 : 0;
  }
  const height = heightAt(drag, y);
  return stops.reduce((best, stop) =>
    Math.abs(stop - height) < Math.abs(best - height) ? stop : best,
  );
}

type Props = {
  title: string;
  height: SheetHeight;
  onHeightChange: (height: SheetHeight) => void;
  children: ReactNode;
};

export function SnapBottomSheet({
  title,
  height,
  onHeightChange,
  children,
}: Props) {
  const titleId = useId();
  const panel = useRef<HTMLDialogElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const ignoreClick = useRef(false);
  const [preview, setPreview] = useState<number | null>(null);
  const open = height > 0;
  const previousOpen = useRef(open);
  const visibleHeight = preview ?? height;

  useEffect(() => {
    if (open && !previousOpen.current) {
      grip.current?.focus({ preventScroll: true });
    }
    previousOpen.current = open;
  }, [open]);

  function start(y: number, time: number) {
    const sheet = panel.current;
    if (!sheet?.parentElement) return;
    drag.current = {
      startY: y,
      startHeight: sheet.getBoundingClientRect().height,
      containerHeight: sheet.parentElement.clientHeight,
      sampleY: y,
      sampleTime: time,
      velocity: 0,
      moved: false,
    };
  }

  function move(y: number, time: number) {
    const active = drag.current;
    if (!active) return;
    if (!active.moved && Math.abs(active.startY - y) < 4) return;
    active.moved = true;
    const elapsed = time - active.sampleTime;
    if (elapsed >= 8) {
      active.velocity = (active.sampleY - y) / elapsed;
      active.sampleY = y;
      active.sampleTime = time;
    }
    setPreview(heightAt(active, y));
  }

  function cancel() {
    drag.current = null;
    setPreview(null);
  }

  function finish(y: number, time: number) {
    const active = drag.current;
    cancel();
    if (active?.moved) onHeightChange(destination(active, y, time));
  }

  // 목록이 맨 위에 있을 때만 첫 이동 방향으로 이번 제스처의 주체를 정한다.
  const moveContent = useEffectEvent((event: TouchEvent) => {
    const active = drag.current;
    if (!active) return;
    const y = event.touches[0].clientY;
    if (
      !event.cancelable ||
      (!active.moved && height === 90 && y < active.startY)
    ) {
      cancel();
      return;
    }
    event.preventDefault();
    move(y, event.timeStamp);
  });
  const finishContent = useEffectEvent((event: TouchEvent) => {
    if (drag.current) finish(event.changedTouches[0].clientY, event.timeStamp);
  });

  useEffect(() => {
    const list = content.current;
    if (!list || !open) return;
    function begin(event: TouchEvent) {
      if (event.touches.length > 1) cancel();
      else if (list && list.scrollTop <= 0)
        start(event.touches[0].clientY, event.timeStamp);
    }
    list.addEventListener("touchstart", begin, { passive: true });
    list.addEventListener("touchmove", moveContent, { passive: false });
    list.addEventListener("touchend", finishContent);
    list.addEventListener("touchcancel", cancel);
    return () => {
      list.removeEventListener("touchstart", begin);
      list.removeEventListener("touchmove", moveContent);
      list.removeEventListener("touchend", finishContent);
      list.removeEventListener("touchcancel", cancel);
    };
  }, [open]);

  const close = useEffectEvent(() => {
    cancel();
    onHeightChange(0);
  });
  useEffect(() => {
    if (!open) return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) close();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);

  return (
    <div className="snap-layer" inert={!open} data-dragging={preview !== null}>
      <button
        className="snap-shade"
        type="button"
        aria-label="배경을 눌러 닫기"
        tabIndex={-1}
        onClick={() => onHeightChange(0)}
        style={{ opacity: visibleHeight / 200 }}
      />
      <dialog
        ref={panel}
        className="snap-sheet"
        open={open}
        aria-labelledby={titleId}
        style={{ height: visibleHeight + "%" }}
      >
        <button
          type="button"
          ref={grip}
          className="snap-grip"
          aria-label={"시트 높이 " + height + "%, 높이 변경"}
          aria-keyshortcuts="ArrowUp ArrowDown Home End"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            ignoreClick.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            start(event.clientY, event.timeStamp);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              move(event.clientY, event.timeStamp);
          }}
          onPointerUp={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            if (drag.current && !drag.current.moved)
              ignoreClick.current = false;
            finish(event.clientY, event.timeStamp);
          }}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
          onClick={(event) => {
            if (event.detail && ignoreClick.current) return;
            onHeightChange(
              height === 90 ? 25 : stops[stops.indexOf(height) + 1],
            );
          }}
          onKeyDown={(event) => {
            const index = stops.indexOf(height);
            const keys: Record<string, SheetHeight> = {
              ArrowUp: stops[Math.min(3, index + 1)],
              ArrowDown: stops[Math.max(1, index - 1)],
              Home: 25,
              End: 90,
            };
            if (Object.hasOwn(keys, event.key)) {
              event.preventDefault();
              onHeightChange(keys[event.key]);
            }
          }}
        />
        <div className="snap-heading">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            aria-label="시트 닫기"
            onClick={() => onHeightChange(0)}
          >
            <X size={21} aria-hidden />
          </button>
        </div>
        <div className="snap-content" ref={content}>
          {children}
        </div>
      </dialog>
    </div>
  );
}
