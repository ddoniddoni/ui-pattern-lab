"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Check, X } from "lucide-react";

export type Notice = { id: number; text: string };

function ToastMessage({
  notice,
  onDismiss,
}: {
  notice: Notice;
  onDismiss: () => void;
}) {
  const clock = useRef({ id: notice.id, remaining: 5000 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const expire = useEffectEvent(onDismiss);

  useEffect(() => {
    if (clock.current.id !== notice.id) {
      clock.current = { id: notice.id, remaining: 5000 };
    }
    if (paused) return;
    const budget = clock.current;
    const start = performance.now();
    const timer = window.setTimeout(() => expire(), budget.remaining);
    return () => {
      window.clearTimeout(timer);
      budget.remaining = Math.max(
        0,
        budget.remaining - (performance.now() - start),
      );
    };
  }, [notice.id, paused]);

  return (
    <div
      className="toast-message"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <Check aria-hidden size={18} />
      <span aria-hidden="true">{notice.text}</span>
      <button type="button" aria-label="알림 닫기" onClick={onDismiss}>
        <X aria-hidden size={16} />
      </button>
    </div>
  );
}

export function Toast({
  notice,
  onDismiss,
}: {
  notice: Notice | null;
  onDismiss: () => void;
}) {
  return (
    <>
      <div role="status" aria-atomic="true" className="sr-only">
        {notice && <span key={notice.id}>{notice.text}</span>}
      </div>
      {notice && <ToastMessage notice={notice} onDismiss={onDismiss} />}
    </>
  );
}
