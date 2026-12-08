"use client";

import {
  Check,
  CircleCheck,
  CircleX,
  LoaderCircle,
  Pencil,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import "./inline-edit.css";

type Props = {
  label: string;
  value: string;
  onSave: (next: string) => void | Promise<void>;
  validate?: (next: string) => string | undefined;
  placeholder?: string;
  maxLength?: number;
  // 편집 버튼에 보일 짧은 이름. 예: label "주문 이름", shortLabel "이름"
  shortLabel?: string;
};

type Mode = "view" | "edit" | "saving";

type Message = {
  tone: "hint" | "error" | "saving" | "saved";
  text: string;
};

const failedText = "저장하지 못했어요. 다시 시도해 주세요.";
const editHint = "Enter로 저장하고 Esc로 취소해요.";
const savedMessage: Message = { tone: "saved", text: "저장했어요." };

function limitText(length: number, maxLength: number) {
  return `${maxLength}자까지 쓸 수 있어요. 지금 ${length}자예요.`;
}

function reasonOf(error: unknown) {
  return error instanceof Error && error.message ? error.message : failedText;
}

// 메시지 줄에는 한 줄만 둔다. 바로 고칠 수 있는 글자 수 경고가 가장 앞선다.
function pickMessage(
  mode: Mode,
  overLimit?: string,
  feedback?: Message,
): Message {
  if (overLimit) return { tone: "error", text: overLimit };
  if (feedback) return feedback;
  if (mode === "saving") return { tone: "saving", text: "저장하고 있어요." };
  if (mode === "edit") return { tone: "hint", text: editHint };
  return { tone: "hint", text: "" };
}

function focusIsLost() {
  const active = document.activeElement;
  return !active || active === document.body;
}

// 저장, 취소 버튼을 눌러도 입력란이 포커스를 잃지 않게 해서
// 떠날 때 저장이 버튼 동작보다 먼저 일어나지 않게 한다.
function keepFocus(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
}

export function InlineEdit({
  label,
  value,
  onSave,
  validate,
  placeholder,
  maxLength,
  shortLabel = label,
}: Props) {
  const id = useId();
  const [mode, setMode] = useState<Mode>("view");
  const [draft, setDraft] = useState("");
  // 편집 중에는 오류를, 보기 상태에서는 저장 결과를 담는다.
  const [feedback, setFeedback] = useState<Message>();
  const input = useRef<HTMLInputElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const open = useRef(false);
  const pending = useRef(false);
  const restore = useRef(false);
  const editing = mode !== "view";
  const saving = mode === "saving";
  const length = draft.trim().length;
  const overLimit =
    editing && maxLength !== undefined && length > maxLength
      ? limitText(length, maxLength)
      : undefined;
  const message = pickMessage(mode, overLimit, feedback);
  const invalid = message.tone === "error";

  useEffect(() => {
    if (editing) {
      input.current?.focus();
      input.current?.select();
      return;
    }
    if (restore.current) {
      restore.current = false;
      editButton.current?.focus();
    }
  }, [editing]);

  function problemOf(next: string) {
    if (maxLength !== undefined && next.length > maxLength) {
      return limitText(next.length, maxLength);
    }
    return validate?.(next);
  }

  function startEdit() {
    open.current = true;
    setDraft(value);
    setFeedback(undefined);
    setMode("edit");
  }

  function close(restoreFocus: boolean, result?: Message) {
    open.current = false;
    restore.current = restoreFocus;
    setFeedback(result);
    setMode("view");
  }

  function cancel() {
    if (pending.current) return;
    close(true);
  }

  async function commit(fromBlur: boolean) {
    if (pending.current || !open.current) return;
    const next = draft.trim();
    // 바뀐 게 없으면 저장 요청 없이 보기 상태로 돌아간다.
    if (next === value) {
      close(!fromBlur);
      return;
    }
    const problem = problemOf(next);
    if (problem) {
      setFeedback({ tone: "error", text: problem });
      return;
    }
    pending.current = true;
    setMode("saving");
    setFeedback(undefined);
    try {
      await onSave(next);
      // 떠나서 저장했고 포커스가 이미 다른 곳에 있으면 빼앗지 않는다.
      close(!fromBlur || focusIsLost(), savedMessage);
    } catch (reason) {
      setMode("edit");
      setFeedback({ tone: "error", text: reasonOf(reason) });
    } finally {
      pending.current = false;
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글을 조합하는 중의 Enter는 글자를 확정하는 키라서 저장하지 않는다.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      void commit(false);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    }
  }

  // 입력란과 두 버튼 사이의 이동은 떠난 것으로 보지 않는다.
  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    void commit(true);
  }

  const Icon =
    message.tone === "error"
      ? CircleX
      : message.tone === "saved"
        ? CircleCheck
        : null;

  return (
    <div className="inline-edit">
      <div
        className="inline-edit-row"
        onBlur={editing ? handleBlur : undefined}
      >
        {editing ? (
          <>
            <label htmlFor={id} className="inline-edit-label">
              {label}
            </label>
            <input
              ref={input}
              id={id}
              type="text"
              className="inline-edit-input"
              value={draft}
              placeholder={placeholder}
              readOnly={saving}
              autoComplete="off"
              enterKeyHint="done"
              aria-invalid={invalid || undefined}
              aria-describedby={`${id}-message`}
              onChange={(event) => {
                setDraft(event.target.value);
                setFeedback(undefined);
              }}
              onKeyDown={handleKeyDown}
            />
            <button
              type="button"
              className="inline-edit-action"
              data-kind="cancel"
              aria-label={`${label} 바꾸기 취소`}
              aria-disabled={saving || undefined}
              onMouseDown={keepFocus}
              onClick={cancel}
            >
              <X size={18} strokeWidth={2.2} aria-hidden />
            </button>
            <button
              type="button"
              className="inline-edit-action"
              data-kind="save"
              aria-label={saving ? `${label} 저장하는 중` : `${label} 저장`}
              aria-disabled={saving || undefined}
              onMouseDown={keepFocus}
              onClick={() => void commit(false)}
            >
              {saving ? (
                <LoaderCircle
                  className="inline-edit-spinner"
                  size={18}
                  aria-hidden
                />
              ) : (
                <Check size={18} strokeWidth={2.4} aria-hidden />
              )}
            </button>
          </>
        ) : (
          <button
            ref={editButton}
            type="button"
            className="inline-edit-view"
            aria-label={`${label} 바꾸기, 현재 ${value || "비어 있음"}`}
            onClick={startEdit}
          >
            <span
              className="inline-edit-value"
              data-empty={value ? undefined : true}
            >
              {value || placeholder}
            </span>
            <span className="inline-edit-chip">
              <Pencil size={15} strokeWidth={2.2} aria-hidden />
              <span className="inline-edit-chip-text">{shortLabel} 바꾸기</span>
            </span>
          </button>
        )}
      </div>
      <p
        id={`${id}-message`}
        className="inline-edit-message"
        data-tone={message.tone}
        aria-live="polite"
      >
        {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
        {message.text}
      </p>
    </div>
  );
}
