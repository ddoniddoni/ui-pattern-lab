"use client";
import { useId, useRef, type ReactNode } from "react";
export function Drawer({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = useId(),
    panel = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        type="button"
        className="action-button primary"
        ref={trigger}
        aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}
      >
        {title}
      </button>
      <dialog
        className="lab-drawer"
        ref={panel}
        aria-labelledby={id}
        onClose={() => trigger.current?.focus()}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const stops = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]',
            ),
          ).filter((el) => el.getClientRects().length);
          const first = stops[0],
            last = stops.at(-1);
          if (event.shiftKey && event.target === first) {
            event.preventDefault();
            last?.focus();
          }
          if (!event.shiftKey && event.target === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <h3 id={id}>{title}</h3>
        <button
          type="button"
          className="action-button"
          onClick={() => panel.current?.close()}
        >
          닫기
        </button>
        {children}
      </dialog>
    </>
  );
}
