"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import "./lightbox.css";

export type LightboxImage = {
  id: string;
  alt: string;
  render: () => ReactNode;
};

type Props = {
  label: string;
  images: readonly LightboxImage[];
  index: number;
  onIndexChange: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type Direction = "prev" | "next";

type Gesture = {
  id: number;
  x: number;
  y: number;
  time: number;
  dx: number;
  dy: number;
  axis: "x" | "y" | null;
};

const reduceQuery = "(prefers-reduced-motion: reduce)";
// 손가락이 이만큼 움직인 뒤에야 가로로 넘기는지 아래로 끄는지 정한다.
const axisSlop = 10;
const swipeDistance = 64;
const closeDistance = 110;
const flickTime = 280;
const keySteps = new Map([
  ["ArrowLeft", -1],
  ["ArrowRight", 1],
]);

function subscribeZoom(onChange: () => void) {
  const viewport = window.visualViewport;
  viewport?.addEventListener("resize", onChange);
  return () => viewport?.removeEventListener("resize", onChange);
}

function pageZoomed() {
  return (window.visualViewport?.scale ?? 1) > 1.01;
}

function axisOf(dx: number, dy: number) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < axisSlop) return null;
  return Math.abs(dx) > Math.abs(dy) ? "x" : "y";
}

function track(gesture: Gesture, event: PointerEvent): Gesture {
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  return { ...gesture, dx, dy, axis: gesture.axis ?? axisOf(dx, dy) };
}

// 끝 장에서 더 밀면 조금만 따라오게 해 더 넘길 사진이 없다는 것을 보여 준다.
function dragOffset(gesture: Gesture, atStart: boolean, atEnd: boolean) {
  if (gesture.axis === "y") return { x: 0, y: Math.max(0, gesture.dy) };
  if (gesture.axis !== "x") return { x: 0, y: 0 };
  const blocked = (gesture.dx > 0 && atStart) || (gesture.dx < 0 && atEnd);
  return { x: blocked ? gesture.dx * 0.25 : gesture.dx, y: 0 };
}

// 충분히 멀리 밀었거나 짧게 튕기듯 밀었으면 넘기거나 닫는다.
function swipeOf(gesture: Gesture, elapsed: number) {
  const flick = elapsed < flickTime;
  if (gesture.axis === "y") {
    const far = gesture.dy >= closeDistance || (flick && gesture.dy > 48);
    return far ? "close" : null;
  }
  if (gesture.axis !== "x") return null;
  const distance = Math.abs(gesture.dx);
  if (distance < swipeDistance && !(flick && distance > 32)) return null;
  return gesture.dx < 0 ? "next" : "prev";
}

function paintDrag(element: HTMLElement | null, x: number, y: number) {
  if (!element) return;
  element.style.setProperty("--drag-x", `${x}px`);
  element.style.setProperty("--drag-y", `${y}px`);
  element.style.setProperty("--drag-fade", String(Math.min(1, y / 320)));
  element.toggleAttribute("data-dragging", x !== 0 || y !== 0);
}

function keyTarget(key: string, current: number, last: number) {
  if (key === "Home") return 0;
  if (key === "End") return last;
  const step = keySteps.get(key);
  return step === undefined ? undefined : current + step;
}

function keepTabInside(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const stops = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not(:disabled):not([tabindex="-1"])',
    ),
  );
  const first = stops[0];
  const last = stops.at(-1);
  const edge = event.shiftKey ? first : last;
  if (event.target !== edge && event.target !== event.currentTarget) return;
  event.preventDefault();
  (event.shiftKey ? last : first)?.focus();
}

// 스크롤바가 사라져 뒤 화면이 옆으로 밀리지 않도록 그 폭만큼 여백을 둔다.
function lockScroll() {
  const root = document.documentElement;
  const gap = window.innerWidth - root.clientWidth;
  const { overflow, paddingRight } = root.style;
  root.style.setProperty("overflow", "hidden");
  if (gap > 0) root.style.setProperty("padding-right", `${gap}px`);
  return () => {
    root.style.setProperty("overflow", overflow);
    root.style.setProperty("padding-right", paddingRight);
  };
}

function zoomFrames(from: DOMRect, to: DOMRect) {
  const x = from.left + from.width / 2 - (to.left + to.width / 2);
  const y = from.top + from.height / 2 - (to.top + to.height / 2);
  const scale = from.width / to.width;
  return [
    { transform: `translate(${x}px, ${y}px) scale(${scale})` },
    { transform: "none" },
  ];
}

export function Lightbox({
  label,
  images,
  index,
  onIndexChange,
  open,
  onOpenChange,
}: Props) {
  const id = useId();
  const captionId = `${id}-caption`;
  const positionId = `${id}-position`;
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const prevButton = useRef<HTMLButtonElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const thumbs = useRef(new Map<string, HTMLButtonElement>());
  const gesture = useRef<Gesture | null>(null);
  // 밀기를 마친 손가락이 배경 버튼의 클릭으로 이어져 창이 닫히지 않게 한다.
  const swiped = useRef(false);
  // 넘긴 방향. 연 직후에는 null이라 넘김 효과와 위치 알림을 쓰지 않는다.
  const [direction, setDirection] = useState<Direction | null>(null);
  const zoomed = useSyncExternalStore(subscribeZoom, pageZoomed, () => false);
  const count = images.length;
  const last = Math.max(count - 1, 0);
  const current = Math.min(Math.max(index, 0), last);
  const image = images[current];
  const position = `${count}장 중 ${current + 1}번째`;

  function close() {
    onOpenChange(false);
  }

  function openAt(target: number) {
    setDirection(null);
    onIndexChange(target);
    onOpenChange(true);
  }

  function go(target: number) {
    const next = Math.min(Math.max(target, 0), last);
    if (next === current) return;
    // 누른 버튼이 끝에 닿아 꺼지면 포커스를 반대쪽 버튼으로 옮긴다.
    const active = document.activeElement;
    if (next === last && active === nextButton.current)
      prevButton.current?.focus();
    if (next === 0 && active === prevButton.current)
      nextButton.current?.focus();
    setDirection(next > current ? "next" : "prev");
    onIndexChange(next);
  }

  function handleKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Tab") {
      keepTabInside(event);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = keyTarget(event.key, current, last);
    if (target === undefined) return;
    event.preventDefault();
    go(target);
  }

  // Escape는 바로 오는 cancel에서 상태를 닫는다. close 이벤트는 한 박자 늦게
  // 오므로, 그 사이 다시 연 창을 닫지 않게 창이 닫혀 있을 때만 따른다.
  function cancelFromKey(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    close();
  }

  function closeFromBrowser() {
    if (!dialog.current?.open) close();
  }

  function closeFromBackdrop() {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    close();
  }

  // 누른 작은 사진 자리에서 커지며 열린다. 동작 줄이기에서는 바로 연다.
  const zoomIn = useEffectEvent(() => {
    if (window.matchMedia(reduceQuery).matches) return;
    const thumb = image && thumbs.current.get(image.id);
    const element = photo.current;
    if (!thumb || !element) return;
    const to = element.getBoundingClientRect();
    if (!to.width) return;
    element.animate(zoomFrames(thumb.getBoundingClientRect(), to), {
      duration: 280,
      easing: "cubic-bezier(0.2, 0, 0, 1)",
    });
  });

  // 닫으면 마지막으로 보던 사진의 작은 사진으로 포커스를 돌려준다.
  const returnFocus = useEffectEvent(() => {
    const thumb = image && thumbs.current.get(image.id);
    if (thumb?.isConnected) thumb.focus();
  });

  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    if (!element.open) element.showModal();
    closeButton.current?.focus();
    zoomIn();
    const unlock = lockScroll();
    return () => {
      unlock();
      gesture.current = null;
      paintDrag(element, 0, 0);
      if (element.open) element.close();
      returnFocus();
    };
  }, [open]);

  const startDrag = useEffectEvent((event: PointerEvent) => {
    swiped.current = false;
    // 두 번째 손가락이 닿으면 확대로 보고 브라우저에 맡긴다.
    if (!event.isPrimary) {
      gesture.current = null;
      paintDrag(dialog.current, 0, 0);
      return;
    }
    if (event.pointerType === "mouse" || pageZoomed()) return;
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      dx: 0,
      dy: 0,
      axis: null,
    };
  });

  const moveDrag = useEffectEvent((event: PointerEvent) => {
    const active = gesture.current;
    if (active?.id !== event.pointerId) return;
    const next = track(active, event);
    gesture.current = next;
    const offset = dragOffset(next, current === 0, current === last);
    paintDrag(dialog.current, offset.x, offset.y);
  });

  const endDrag = useEffectEvent((event: PointerEvent) => {
    const active = gesture.current;
    if (active?.id !== event.pointerId) return;
    const done = track(active, event);
    gesture.current = null;
    swiped.current = done.axis !== null;
    paintDrag(dialog.current, 0, 0);
    const swipe = swipeOf(done, event.timeStamp - done.time);
    if (swipe === "close") close();
    else if (swipe) go(current + (swipe === "next" ? 1 : -1));
  });

  const cancelDrag = useEffectEvent(() => {
    gesture.current = null;
    paintDrag(dialog.current, 0, 0);
  });

  // 손가락 밀기는 사진 영역에서만 받는다. 마우스는 버튼과 방향키로 넘긴다.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const down = (event: PointerEvent) => startDrag(event);
    const move = (event: PointerEvent) => moveDrag(event);
    const up = (event: PointerEvent) => endDrag(event);
    const cancel = () => cancelDrag();
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", cancel);
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", cancel);
    };
  }, []);

  return (
    <>
      <div className="lightbox-gallery">
        <ul className="lightbox-grid" aria-label={label}>
          {images.map((item, itemIndex) => (
            <li key={item.id}>
              <button
                ref={(node) => {
                  if (node) thumbs.current.set(item.id, node);
                  else thumbs.current.delete(item.id);
                }}
                type="button"
                className="lightbox-thumb"
                aria-label={`${item.alt} 크게 보기`}
                aria-haspopup="dialog"
                onClick={() => openAt(itemIndex)}
              >
                <span className="lightbox-thumb-photo" aria-hidden="true">
                  {item.render()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {/* 빈 곳을 눌러도 포커스가 창 안에 남아 방향키가 듣도록 창도 포커스를 받는다. */}
      <dialog
        ref={dialog}
        className="lightbox-dialog"
        tabIndex={-1}
        aria-labelledby={captionId}
        aria-describedby={positionId}
        onKeyDown={handleKey}
        onCancel={cancelFromKey}
        onClose={closeFromBrowser}
      >
        <div className="lightbox-bar">
          <p className="lightbox-title">{label}</p>
          <button
            ref={closeButton}
            type="button"
            className="lightbox-close"
            aria-label="닫기"
            onClick={close}
          >
            <X aria-hidden />
          </button>
        </div>
        <div
          ref={stage}
          className="lightbox-stage"
          data-zoomed={zoomed || undefined}
        >
          <button
            type="button"
            className="lightbox-backdrop"
            tabIndex={-1}
            aria-label="배경을 눌러 닫기"
            onClick={closeFromBackdrop}
          />
          {image && (
            <div
              key={image.id}
              className="lightbox-frame"
              data-enter={direction ?? undefined}
            >
              <div
                ref={photo}
                className="lightbox-photo"
                role="img"
                aria-labelledby={captionId}
              >
                {image.render()}
              </div>
            </div>
          )}
        </div>
        <div className="lightbox-foot">
          <p id={captionId} className="lightbox-caption">
            {image?.alt}
          </p>
          <div className="lightbox-nav">
            <button
              ref={prevButton}
              type="button"
              className="lightbox-step"
              aria-label="이전 사진"
              disabled={current === 0}
              onClick={() => go(current - 1)}
            >
              <ChevronLeft aria-hidden />
            </button>
            <p id={positionId} className="lightbox-position" aria-hidden="true">
              {position}
            </p>
            <button
              ref={nextButton}
              type="button"
              className="lightbox-step"
              aria-label="다음 사진"
              disabled={current === last}
              onClick={() => go(current + 1)}
            >
              <ChevronRight aria-hidden />
            </button>
          </div>
          <p className="lightbox-sr" aria-live="polite">
            {direction && image ? `${position}, ${image.alt}` : ""}
          </p>
        </div>
      </dialog>
    </>
  );
}
