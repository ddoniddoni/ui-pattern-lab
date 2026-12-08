"use client";

import {
  AlertTriangle,
  Check,
  Circle,
  CircleCheck,
  CircleX,
  Eye,
  EyeOff,
} from "lucide-react";
import { useId, useState, type KeyboardEvent, type Ref } from "react";
import "./password-field.css";

export type PasswordRule = {
  label: string;
  test: (value: string) => boolean;
};

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "new-password" | "current-password";
  name?: string;
  rules?: readonly PasswordRule[];
  hint?: string;
  error?: string;
  success?: string;
  onBlur?: () => void;
  ref?: Ref<HTMLInputElement>;
};

const hangul = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;

export function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  name,
  rules,
  hint,
  error,
  success,
  onBlur,
  ref,
}: Props) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [composing, setComposing] = useState(false);
  const korean = composing || hangul.test(value);
  // 입력 중에 바로 고칠 수 있는 안내를 오류보다 먼저 보여 준다.
  const message = capsLock
    ? { tone: "warning", text: "Caps Lock이 켜져 있어요." }
    : korean
      ? { tone: "warning", text: "한글이 입력됐어요. 한/영 키를 확인해 주세요." }
      : error
        ? { tone: "error", text: error }
        : success
          ? { tone: "success", text: success }
          : { tone: "hint", text: hint ?? "" };
  const Icon =
    message.tone === "error"
      ? CircleX
      : message.tone === "warning"
        ? AlertTriangle
        : message.tone === "success"
          ? CircleCheck
          : null;
  const describedBy = rules
    ? `${id}-message ${id}-rules`
    : `${id}-message`;

  function readCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  return (
    <div className="password-field" data-invalid={error ? true : undefined}>
      <label htmlFor={id}>{label}</label>
      <div className="password-input">
        <input
          ref={ref}
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={readCapsLock}
          onKeyUp={readCapsLock}
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={() => setComposing(false)}
          onBlur={() => {
            setCapsLock(false);
            setComposing(false);
            onBlur?.();
          }}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label="비밀번호 표시"
          aria-pressed={visible}
          aria-controls={id}
          onClick={() => setVisible((shown) => !shown)}
        >
          {visible ? (
            <EyeOff size={20} aria-hidden />
          ) : (
            <Eye size={20} aria-hidden />
          )}
        </button>
      </div>
      <p
        id={`${id}-message`}
        className="password-message"
        data-tone={message.tone}
        aria-live="polite"
      >
        {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
        {message.text}
      </p>
      {rules && (
        <ul
          id={`${id}-rules`}
          className="password-rules"
          aria-label="비밀번호 조건"
        >
          {rules.map((rule) => {
            const met = rule.test(value);
            const RuleIcon = met ? Check : Circle;
            return (
              <li key={rule.label} data-met={met || undefined}>
                <RuleIcon size={14} strokeWidth={met ? 3 : 2} aria-hidden />
                {rule.label}
                <span className="password-hidden">
                  {met ? " 충족" : " 미충족"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
