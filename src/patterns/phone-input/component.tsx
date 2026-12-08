"use client";

import { AlertTriangle, CircleX } from "lucide-react";
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import "./phone-input.css";

type Props = {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  error?: string;
  hint?: string;
  ref?: Ref<HTMLInputElement>;
};

const onlyDigits = "숫자만 입력할 수 있어요.";

// 서울 지역번호 02는 10자리, 나머지는 11자리까지 받는다.
export function maxPhoneDigits(digits: string) {
  return digits.startsWith("02") ? 10 : 11;
}

// 010-1234-5678, 02-123-4567, 031-123-4567처럼 자릿수에 맞춰 하이픈을 넣는다.
export function formatPhone(digits: string) {
  const head = digits.startsWith("02") ? 2 : 3;
  if (!digits.startsWith("0") || digits.length <= head) return digits;
  const rest = digits.slice(head);
  const area = digits.slice(0, head);
  if (rest.length <= 3) return `${area}-${rest}`;
  // 가운데 묶음은 번호가 가장 길 때만 4자리가 된다.
  const middle = digits.length === maxPhoneDigits(digits) ? 4 : 3;
  return `${area}-${rest.slice(0, middle)}-${rest.slice(middle)}`;
}

// +82로 시작하면 국가번호를 빼고 앞에 0을 붙인다.
function toNational(text: string) {
  if (!text.startsWith("+82")) return text;
  const rest = text.slice(3).replace(/^[\s\-.()]+/, "");
  return rest.startsWith("0") ? rest : `0${rest}`;
}

// 하이픈 위치가 바뀌어도 커서 왼쪽에 있던 숫자의 개수를 유지한다.
function caretAfterDigits(display: string, count: number) {
  let position = 0;
  while (position < display.length && count > 0) {
    if (display[position] !== "-") count--;
    position++;
  }
  return position;
}

function selection(input: HTMLInputElement) {
  return { start: input.selectionStart ?? 0, end: input.selectionEnd ?? 0 };
}

export function PhoneInput({
  label,
  value,
  onChange,
  error,
  hint,
  ref,
}: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const previous = useRef({ start: 0, end: 0 });
  const [notice, setNotice] = useState("");
  const [composition, setComposition] = useState<string | null>(null);
  const formatted = formatPhone(value);
  // 메시지는 한 줄만 보여 준다. 바로 고칠 수 있는 안내가 앞선다.
  const message = notice
    ? { tone: "warning", text: notice, Icon: AlertTriangle }
    : error
      ? { tone: "error", text: error, Icon: CircleX }
      : { tone: "hint", text: hint ?? "", Icon: null };
  const Icon = message.Icon;

  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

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
    // 하이픈만 지워진 경우 지우는 방향의 숫자를 대신 지운다.
    if (
      start === end &&
      formatted[caret] === "-" &&
      raw === formatted.slice(0, caret) + formatted.slice(caret + 1)
    ) {
      if (kind === "deleteContentBackward") {
        raw = raw.slice(0, caret - 1) + raw.slice(caret);
        caret--;
      } else if (kind === "deleteContentForward") {
        raw = raw.slice(0, caret) + raw.slice(caret + 1);
      }
    }

    let text = raw.normalize("NFKC");
    // 자동 채우기가 국가번호를 붙여 넣은 경우
    if (text.trimStart().startsWith("+82")) {
      text = toNational(text.trim());
      caret = text.length;
    }
    const digits = text.replace(/[\s\-.()]/g, "");
    const limit = maxPhoneDigits(digits);
    const problem = /\D/.test(digits)
      ? onlyDigits
      : digits.length > limit
        ? `번호는 ${limit}자리까지 입력할 수 있어요.`
        : "";
    if (problem) {
      // 받지 않은 입력은 되돌리고 원래 선택 구간도 그대로 둔다.
      input.value = formatted;
      input.setSelectionRange(start, end);
      setNotice(problem);
      return;
    }

    const next = formatPhone(digits);
    const count = text.slice(0, caret).replace(/\D/g, "").length;
    const position = caretAfterDigits(next, count);
    // 값이 같아 부모가 다시 렌더링하지 않아도 서식과 커서를 복원한다.
    if (input.value !== next) input.value = next;
    input.setSelectionRange(position, position);
    setNotice("");
    if (digits !== value) onChange(digits);
  }

  return (
    <div className="phone-field" data-invalid={error ? true : undefined}>
      <label htmlFor={id}>{label}</label>
      <input
        ref={inputRef}
        id={id}
        name="phone"
        type="tel"
        value={composition ?? formatted}
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="010-0000-0000"
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-message`}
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
          const input = event.currentTarget;
          const pasted = event.clipboardData
            .getData("text")
            .normalize("NFKC")
            .trim();
          const { start, end } = selection(input);
          previous.current = { start, end };
          const national = toNational(pasted);
          const whole = national.replace(/[\s\-.()]/g, "");
          // 국가번호가 붙었거나 0으로 시작하는 온전한 번호면 전체를 바꾼다.
          if (pasted.startsWith("+82") || /^0\d{8,}$/.test(whole)) {
            update(input, national, national.length);
            return;
          }
          update(
            input,
            formatted.slice(0, start) + pasted + formatted.slice(end),
            start + pasted.length,
          );
        }}
        onBlur={() => setNotice("")}
      />
      <p
        id={`${id}-message`}
        className="phone-message"
        data-tone={message.tone}
        aria-live="polite"
      >
        {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
        {message.text}
      </p>
    </div>
  );
}
