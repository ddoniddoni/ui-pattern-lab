"use client";

import {
  AlertTriangle,
  CircleAlert,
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
  // 입력을 시작한 뒤 맞추지 못한 조건 중 첫 번째만 고른다.
  const unmet =
    value === "" ? undefined : rules.find((rule) => !rule.test(value));
  // 메시지는 한 줄만 보여 준다. 바로 고칠 수 있는 안내가 앞선다.
  const message = korean
    ? { tone: "warning", text: koreanNotice, Icon: AlertTriangle }
    : unmet
      ? { tone: "error", text: unmet.label, Icon: CircleAlert }
      : error
        ? { tone: "error", text: error, Icon: CircleX }
        : status
          ? {
              tone: status.tone === "taken" ? "error" : status.tone,
              text: status.message,
              Icon:
                status.tone === "taken"
                  ? CircleX
                  : status.tone === "available"
                    ? CircleCheck
                    : null,
            }
          : { tone: "hint", text: hint ?? "", Icon: null };
  const Icon = message.Icon;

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
          aria-describedby={`${id}-message`}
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
    </div>
  );
}
