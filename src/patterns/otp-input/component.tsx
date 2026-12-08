"use client";

import { CircleX } from "lucide-react";
import {
  useId,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type Ref,
  type SyntheticEvent,
} from "react";
import "./otp-input.css";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  length?: number;
  onComplete?: (code: string) => void;
  error?: string;
  hint?: string;
  readOnly?: boolean;
  ref?: Ref<HTMLInputElement>;
};

// 전각 숫자는 일반 숫자로 바꾸고 하이픈, 공백 같은 나머지 글자는 버린다.
function digitsOf(text: string, length: number) {
  return text.normalize("NFKC").replace(/\D/g, "").slice(0, length);
}

export function OtpInput({
  label,
  value,
  onChange,
  length = 6,
  onComplete,
  error,
  hint,
  readOnly = false,
  ref,
}: Props) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, length - 1);

  function update(next: string) {
    const digits = digitsOf(next, length);
    if (digits === value) return;
    onChange(digits);
    if (digits.length === length) onComplete?.(digits);
  }

  // 붙여넣거나 자동으로 채우면 앞의 값에 이어 붙이지 않고 새 번호로 바꾼다.
  function paste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    if (readOnly) return;
    update(event.clipboardData.getData("text"));
  }

  // 칸 모양과 실제 커서가 어긋나지 않도록 커서를 늘 마지막 입력 위치에 둔다.
  function keepCaretAtEnd(event: SyntheticEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const end = input.value.length;
    if (input.selectionStart !== end || input.selectionEnd !== end) {
      input.setSelectionRange(end, end);
    }
  }

  return (
    <div
      className="otp-field"
      data-invalid={error ? true : undefined}
      style={{ "--otp-length": length } as CSSProperties}
    >
      <label htmlFor={id}>{label}</label>
      <div
        className="otp-input"
        data-focused={focused || undefined}
        data-readonly={readOnly || undefined}
      >
        <div className="otp-cells" aria-hidden>
          {Array.from({ length }, (_, index) => (
            <span
              key={index}
              data-filled={index < value.length || undefined}
              data-active={
                (focused && !readOnly && index === active) || undefined
              }
            >
              {value[index]}
            </span>
          ))}
        </div>
        <input
          ref={ref}
          id={id}
          name="one-time-code"
          type="text"
          value={value}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoCorrect="off"
          spellCheck={false}
          readOnly={readOnly}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-message`}
          onChange={(event) => update(event.target.value)}
          onPaste={paste}
          onSelect={keepCaretAtEnd}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </div>
      <p
        id={`${id}-message`}
        className="otp-message"
        data-tone={error ? "error" : "hint"}
        aria-live="polite"
      >
        {error && <CircleX size={16} strokeWidth={2.2} aria-hidden />}
        {error ?? hint}
      </p>
    </div>
  );
}
