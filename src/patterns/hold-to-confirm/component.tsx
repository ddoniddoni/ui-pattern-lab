"use client";

import { Check, Fingerprint, RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import "./hold-to-confirm.css";

type Phase = "idle" | "holding" | "cancelled" | "review" | "done";
type Hold = { source: number | string; timer: number };
type Props = {
  label: string;
  onConfirm: () => void;
  durationMs?: number;
  onReset?: () => void;
};

export function HoldToConfirm({
  label,
  onConfirm,
  durationMs = 1500,
  onReset,
}: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const active = useRef<Hold | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const hintId = useId();
  const reviewing = phase === "review";
  const done = phase === "done";
  const hints = {
    idle: durationMs / 1000 + "초 동안 길게 눌러주세요",
    holding: "지금 손을 떼면 취소돼요",
    cancelled: "취소됐어요. 다시 길게 눌러주세요",
    review: "아래 버튼을 눌러 확정하세요",
    done: label + " 완료",
  };

  function cancel() {
    if (!active.current) return;
    window.clearTimeout(active.current.timer);
    active.current = null;
    setPhase("cancelled");
  }

  useEffect(() => {
    function hide() {
      if (document.hidden) cancel();
    }
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", hide);
      window.clearTimeout(active.current?.timer);
    };
  }, []);

  function confirm() {
    active.current = null;
    setPhase("done");
    onConfirm();
  }

  function start(source: Hold["source"]) {
    if (active.current || reviewing || done) return;
    const timer = window.setTimeout(confirm, durationMs);
    active.current = { source, timer };
    setPhase("holding");
  }

  function switchMode(next: "idle" | "review") {
    cancel();
    setPhase(next);
    button.current?.focus({ preventScroll: true });
  }

  const caption = (
    <>
      <Fingerprint aria-hidden size={23} strokeWidth={1.9} />
      {label}
    </>
  );

  return (
    <div className="hold-control" data-phase={phase}>
      <p className="hold-hint" id={hintId} role="status">
        {hints[phase]}
      </p>
      <button
        type="button"
        ref={button}
        className="hold-target"
        aria-label={done ? "확정 완료" : undefined}
        aria-describedby={hintId}
        aria-disabled={done}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary || done || reviewing)
            return;
          // WebKit의 뒤따르는 mousedown이 방금 준 포커스를 해제하지 않게 한다.
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          start(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (active.current?.source !== event.pointerId) return;
          // 포인터를 캡처한 뒤에는 버튼 밖에서도 이동 이벤트를 받는다.
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX >= bounds.right ||
            event.clientY < bounds.top ||
            event.clientY >= bounds.bottom
          )
            cancel();
        }}
        onPointerUp={(event) => {
          if (active.current?.source === event.pointerId) cancel();
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={(event) => {
          if (active.current?.source === event.pointerId) cancel();
        }}
        onContextMenu={(event) => event.preventDefault()}
        onBlur={cancel}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            if (reviewing) switchMode("idle");
            else cancel();
            return;
          }
          if (event.key !== "Enter" && event.key !== " ") return;
          if (reviewing && !event.repeat) return;
          event.preventDefault();
          if (!event.repeat) start(event.key);
        }}
        onKeyUp={(event) => {
          if (active.current?.source === event.key) cancel();
        }}
        onClick={(event) => {
          if (done || active.current) return;
          if (reviewing) confirm();
          // 보조 기술이 누름 이벤트 없이 보낸 클릭은 두 단계 확인으로 연결한다.
          else if (event.detail === 0) switchMode("review");
        }}
      >
        {done ? (
          <Check size={28} strokeWidth={3} aria-hidden />
        ) : reviewing ? (
          label + " 확정"
        ) : (
          <>
            {caption}
            <span
              aria-hidden
              className="hold-fill"
              style={{ animationDuration: durationMs + "ms" }}
            >
              {caption}
            </span>
          </>
        )}
      </button>
      {done ? (
        onReset && (
          <button
            type="button"
            className="hold-alternate"
            onClick={() => {
              onReset();
              switchMode("idle");
            }}
          >
            <RotateCcw size={15} aria-hidden />
            다시 체험하기
          </button>
        )
      ) : (
        <button
          type="button"
          className="hold-alternate"
          onClick={() => switchMode(reviewing ? "idle" : "review")}
        >
          {reviewing ? "취소" : "두 단계로 확인"}
        </button>
      )}
    </div>
  );
}
