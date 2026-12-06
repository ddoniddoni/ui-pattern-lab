"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { Archive } from "lucide-react";

type ConfirmDialogProps = {
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
};

export function ConfirmDialog({
  triggerLabel,
  title,
  description,
  confirmLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  const id = useId();
  const titleId = id + "-title";
  const descriptionId = id + "-description";
  function open() {
    dialog.current?.showModal();
    cancel.current?.focus();
  }

  function keepTabInsideFrame(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const first = cancel.current;
    const last = confirm.current;
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  return (
    <>
      <button
        className="action-button primary"
        ref={trigger}
        onClick={open}
        aria-haspopup="dialog"
      >
        {triggerLabel}
      </button>
      <dialog
        className="confirm-dialog"
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onKeyDown={keepTabInsideFrame}
        onClose={() => trigger.current?.focus()}
      >
        <div className="dialog-emblem">
          <Archive aria-hidden size={21} />
        </div>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        <div className="dialog-actions">
          <button
            className="action-button"
            ref={cancel}
            onClick={() => dialog.current?.close()}
          >
            취소
          </button>
          <button
            className="action-button primary"
            ref={confirm}
            onClick={() => {
              dialog.current?.close();
              onConfirm();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
