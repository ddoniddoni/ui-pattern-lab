"use client";

import { CircleX } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import "./amount-input.css";

type Props = {
  label: string;
  value: number | null;
  onChange: (amount: number | null) => void;
  error?: string;
};

function readWon(amount: number) {
  if (amount === 0) return "영 원";
  const groups = [];
  for (const unit of ["", "만", "억"]) {
    const group = amount % 10000;
    if (group) {
      let text = "";
      const digits = String(group).padStart(4, "0");
      for (let index = 0; index < digits.length; index++) {
        const digit = digits[index];
        if (digit === "0") continue;
        if (digit !== "1" || index === 3)
          text += "영일이삼사오육칠팔구"[Number(digit)];
        text += ["천", "백", "십", ""][index];
      }
      groups.unshift(text + unit);
    }
    amount = Math.floor(amount / 10000);
  }
  return groups.join(" ") + " 원";
}

// 쉼표 위치가 바뀌어도 커서 왼쪽에 있던 숫자의 개수를 유지한다.
function caretAfterDigits(display: string, count: number) {
  let position = 0;
  while (position < display.length && count > 0) {
    if (display[position] !== ",") count--;
    position++;
  }
  return position;
}

const invalidAmount = "원 단위로 숫자만 입력해 주세요.";

function selection(input: HTMLInputElement) {
  return { start: input.selectionStart ?? 0, end: input.selectionEnd ?? 0 };
}

export function AmountInput({ label, value, onChange, error }: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const previous = useRef({ start: 0, end: 0 });
  const [notice, setNotice] = useState("");
  const [composition, setComposition] = useState<string | null>(null);
  const formatted = value?.toLocaleString("ko-KR") ?? "";
  const display = composition ?? formatted;
  const message = notice || error;

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const remember = (event: InputEvent) => {
      if (!event.isComposing) previous.current = selection(input);
    };
    input.addEventListener("beforeinput", remember);
    return () => input.removeEventListener("beforeinput", remember);
  }, []);

  function update(
    input: HTMLInputElement,
    raw: string,
    caret: number,
    kind?: string,
  ) {
    const { start, end } = previous.current;
    // 구분자만 지워진 경우 삭제 방향의 숫자까지 한 번에 지운다.
    if (
      start === end &&
      formatted[caret] === "," &&
      raw === formatted.slice(0, caret) + formatted.slice(caret + 1)
    ) {
      if (kind === "deleteContentBackward") {
        raw = raw.slice(0, caret - 1) + raw.slice(caret);
        caret--;
      } else if (kind === "deleteContentForward") {
        raw = raw.slice(0, caret) + raw.slice(caret + 1);
      }
    }

    const digits = raw.normalize("NFKC").replaceAll(",", "");
    const normalized = digits.replace(/^0+(?=\d)/, "");
    if (/\D/.test(digits) || normalized.length > 9) {
      input.value = formatted;
      input.setSelectionRange(start, end);
      setNotice(
        /\D/.test(digits) ? invalidAmount : "최대 9자리까지 입력할 수 있어요.",
      );
      return;
    }

    const next = normalized === "" ? null : Number(normalized);
    const text = next?.toLocaleString("ko-KR") ?? "";
    const removedZeros = digits.length - normalized.length;
    const count = raw.slice(0, caret).replaceAll(",", "").length - removedZeros;
    const position = caretAfterDigits(text, count);
    // 값이 같아 부모가 다시 렌더링하지 않아도 커서를 복원한다.
    if (input.value !== text) input.value = text;
    input.setSelectionRange(position, position);
    setNotice("");
    if (next !== value) onChange(next);
  }

  return (
    <div className="won-field" data-error={!!message}>
      <label htmlFor={id}>{label}</label>
      <div className="won-entry">
        <div className="won-number" data-length={formatted.length}>
          <input
            id={id}
            ref={inputRef}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            aria-label={label + " (원)"}
            aria-invalid={!!error}
            aria-describedby={id + "-description"}
            value={display}
            onCompositionStart={({ currentTarget }) => {
              previous.current = selection(currentTarget);
              setComposition(formatted);
            }}
            onCompositionEnd={({ currentTarget: input }) => {
              setComposition(null);
              update(
                input,
                input.value,
                input.selectionStart ?? input.value.length,
              );
            }}
            onChange={({ currentTarget: input, nativeEvent }) => {
              if (composition !== null) {
                setComposition(input.value);
                return;
              }
              const kind =
                nativeEvent instanceof InputEvent
                  ? nativeEvent.inputType
                  : undefined;
              update(
                input,
                input.value,
                input.selectionStart ?? input.value.length,
                kind,
              );
            }}
            onPaste={(event) => {
              event.preventDefault();
              const pasted = event.clipboardData
                .getData("text")
                .normalize("NFKC")
                .trim();
              const match =
                /^(?:₩\s*|KRW\s*)?(\d+|\d{1,3}(?:,\d{3})+)(?:\s*원)?$/i.exec(
                  pasted,
                );
              if (!match) {
                setNotice(invalidAmount);
                return;
              }
              const input = event.currentTarget;
              const { start, end } = selection(input);
              previous.current = { start, end };
              const amount = match[1].replaceAll(",", "");
              update(
                input,
                formatted.slice(0, start) + amount + formatted.slice(end),
                start + amount.length,
              );
            }}
            onBlur={() => setNotice("")}
          />
          <span aria-hidden="true" className="won-unit">
            <span>{display || "0"}</span>원
          </span>
        </div>
        <button
          type="button"
          aria-label="금액 지우기"
          disabled={value === null}
          onClick={() => {
            setNotice("");
            onChange(null);
            inputRef.current?.focus({ preventScroll: true });
          }}
        >
          <CircleX aria-hidden size={23} />
        </button>
      </div>
      <p role="status" id={id + "-description"}>
        {message || (value !== null && readWon(value))}
      </p>
    </div>
  );
}
