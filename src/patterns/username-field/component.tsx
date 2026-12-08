"use client";

import {
  AlertTriangle,
  Check,
  Circle,
  CircleCheck,
  CircleX,
  LoaderCircle,
} from "lucide-react";
import { useId, useState, type Ref } from "react";
import "./username-field.css";

export type UsernameRule = {
  label: string;
  test: (value: string) => boolean;
};

export type UsernameStatus = {
  tone: "checking" | "available" | "taken";
  message: string;
};

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rules: readonly UsernameRule[];
  hint?: string;
  status?: UsernameStatus;
  error?: string;
  onBlur?: () => void;
  ref?: Ref<HTMLInputElement>;
};

const hangul = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;
const koreanNotice =
  "한글이 입력되고 있어요. 한/영 키를 눌러 영문으로 바꿔 주세요.";

export function UsernameField({
  label,
  value,
  onChange,
  rules,
  hint,
  status,
  error,
  onBlur,
  ref,
}: Props) {
  const id = useId();
  const [composing, setComposing] = useState(false);
  const korean = composing || hangul.test(value);
  const message = error
    ? { tone: "error", text: error }
    : korean
      ? { tone: "warning", text: koreanNotice }
      : status
        ? {
            tone: status.tone === "taken" ? "error" : status.tone,
            text: status.message,
          }
        : { tone: "hint", text: hint ?? "" };
  const Icon =
    message.tone === "error"
      ? CircleX
      : message.tone === "warning"
        ? AlertTriangle
        : message.tone === "available"
          ? CircleCheck
          : null;

  return (
    <div className="username-field" data-invalid={error ? true : undefined}>
      <label htmlFor={id}>{label}</label>
      <div className="username-input">
        <input
          ref={ref}
          id={id}
          name="username"
          type="text"
          value={value}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-message ${id}-rules`}
          onChange={(event) => onChange(event.target.value)}
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={() => setComposing(false)}
          onBlur={() => {
            setComposing(false);
            onBlur?.();
          }}
        />
        {status?.tone === "checking" && !error && (
          <LoaderCircle className="username-spinner" size={18} aria-hidden />
        )}
      </div>
      <p
        id={`${id}-message`}
        className="username-message"
        data-tone={message.tone}
        aria-live="polite"
      >
        {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
        {message.text}
      </p>
      <ul id={`${id}-rules`} className="username-rules" aria-label="아이디 조건">
        {rules.map((rule) => {
          const met = rule.test(value);
          const RuleIcon = met ? Check : Circle;
          return (
            <li key={rule.label} data-met={met || undefined}>
              <RuleIcon size={14} strokeWidth={met ? 3 : 2} aria-hidden />
              {rule.label}
              <span className="username-hidden">
                {met ? " 충족" : " 미충족"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
