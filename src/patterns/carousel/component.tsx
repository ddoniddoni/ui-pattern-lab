"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import "./carousel.css";

export type CarouselSlide = { id: string; content: ReactNode };

type Props = {
  label: string;
  slides: readonly CarouselSlide[];
  index: number;
  onIndexChange: (index: number) => void;
  autoplay?: boolean;
  interval?: number;
};

const reduceQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia(reduceQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// 서버에서는 설정을 알 수 없으니 움직임을 줄인 쪽으로 보고 자동 재생을 미룬다.
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reduceQuery).matches,
    () => true,
  );
}

export function Carousel({
  label,
  slides,
  index,
  onIndexChange,
  autoplay = false,
  interval = 5000,
}: Props) {
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const prev = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // 스크롤이 마지막으로 멈춘 장. 버튼으로 옮기는 동안에는 null이다.
  const settled = useRef<number | null>(0);
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [wasAutoplay, setWasAutoplay] = useState(autoplay);
  const count = slides.length;
  const last = Math.max(count - 1, 0);
  const current = Math.min(Math.max(index, 0), last);
  const canPlay = autoplay && !reduced && count > 1;
  const rotating = canPlay && !stopped && !hovered && !focused;

  // 자동 재생을 새로 켜면 직전에 누른 정지를 잊는다.
  if (autoplay !== wasAutoplay) {
    setWasAutoplay(autoplay);
    setStopped(false);
  }

  const scrollToCurrent = useEffectEvent(() => {
    const element = track.current;
    const slide = element?.children[current];
    if (!element || !(slide instanceof HTMLElement)) return;
    if (Math.abs(element.scrollLeft - slide.offsetLeft) < 2) {
      settled.current = current;
      return;
    }
    // 손으로 밀어 멈춘 위치를 알린 경우라면 다시 스크롤하지 않는다.
    if (settled.current === current) return;
    settled.current = null;
    element.scrollTo({
      left: slide.offsetLeft,
      behavior: reduced ? "auto" : "smooth",
    });
  });

  useEffect(() => {
    scrollToCurrent();
  }, [current]);

  const settle = useEffectEvent(() => {
    const element = track.current;
    if (!element) return;
    let nearest = 0;
    let distance = Infinity;
    Array.from(element.children).forEach((slide, slideIndex) => {
      if (!(slide instanceof HTMLElement)) return;
      const gap = Math.abs(slide.offsetLeft - element.scrollLeft);
      if (gap < distance) {
        distance = gap;
        nearest = slideIndex;
      }
    });
    settled.current = nearest;
    if (nearest !== current) onIndexChange(nearest);
  });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const onEnd = () => settle();
    if ("onscrollend" in window) {
      element.addEventListener("scrollend", onEnd);
      return () => element.removeEventListener("scrollend", onEnd);
    }
    // scrollend를 모르는 브라우저는 스크롤이 잠시 멈추면 끝난 것으로 본다.
    let timer = 0;
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(onEnd, 120);
    };
    element.addEventListener("scroll", wait, { passive: true });
    return () => {
      window.clearTimeout(timer);
      element.removeEventListener("scroll", wait);
    };
  }, []);

  const advance = useEffectEvent(() => {
    onIndexChange(current === last ? 0 : current + 1);
  });

  // 장이 바뀔 때마다 기다리는 시간을 처음부터 다시 센다.
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => advance(), interval);
    return () => window.clearTimeout(timer);
  }, [rotating, current, interval]);

  function go(target: number) {
    const nextIndex = Math.min(Math.max(target, 0), last);
    if (nextIndex === current) return;
    // 누른 버튼이 끝에 닿아 비활성화되면 포커스를 반대쪽 버튼으로 옮긴다.
    const active = document.activeElement;
    if (nextIndex === last && active === next.current) prev.current?.focus();
    if (nextIndex === 0 && active === prev.current) next.current?.focus();
    onIndexChange(nextIndex);
  }

  function moveByKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const targets: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    go(target);
  }

  function enter(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse") setHovered(true);
  }

  // 정지와 재생 버튼에 포커스가 있을 때는 그 버튼으로 직접 고르게 둔다.
  function focusIn(event: FocusEvent<HTMLElement>) {
    setFocused(event.target !== toggle.current);
  }

  function focusOut(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  }

  return (
    <section
      className="carousel"
      aria-roledescription="캐러셀"
      aria-label={label}
      onFocus={focusIn}
      onBlur={focusOut}
    >
      <div className="carousel-bar">
        <p className="carousel-count" aria-hidden>
          <b>{current + 1}</b> / {count}
        </p>
        {canPlay && (
          <button
            ref={toggle}
            type="button"
            className="carousel-toggle"
            onClick={() => setStopped(!stopped)}
          >
            {stopped ? <Play aria-hidden /> : <Pause aria-hidden />}
            {stopped ? "자동 넘김 재생" : "자동 넘김 정지"}
          </button>
        )}
      </div>
      <div
        ref={track}
        className="carousel-track"
        role="group"
        aria-label={`${label} 목록`}
        tabIndex={0}
        onKeyDown={moveByKey}
        onPointerEnter={enter}
        onPointerLeave={() => setHovered(false)}
      >
        {slides.map((slide, slideIndex) => (
          <div
            key={slide.id}
            className="carousel-slide"
            role="group"
            aria-roledescription="슬라이드"
            aria-label={`${count}장 중 ${slideIndex + 1}번째`}
          >
            {slide.content}
          </div>
        ))}
      </div>
      <div className="carousel-controls">
        <button
          ref={prev}
          type="button"
          className="carousel-step"
          aria-label="이전 사진"
          disabled={current === 0}
          onClick={() => go(current - 1)}
        >
          <ChevronLeft aria-hidden />
        </button>
        <div className="carousel-dots">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`${slideIndex + 1}번째 사진 보기`}
              aria-current={slideIndex === current ? "true" : undefined}
              onClick={() => go(slideIndex)}
            />
          ))}
        </div>
        <button
          ref={next}
          type="button"
          className="carousel-step"
          aria-label="다음 사진"
          disabled={current === last}
          onClick={() => go(current + 1)}
        >
          <ChevronRight aria-hidden />
        </button>
      </div>
      {/* 자동으로 넘기는 동안에는 위치를 알리지 않는다. */}
      <p className="carousel-sr" aria-live={rotating ? "off" : "polite"}>
        {`${count}장 중 ${current + 1}번째`}
      </p>
    </section>
  );
}
