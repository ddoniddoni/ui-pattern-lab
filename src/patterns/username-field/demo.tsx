"use client";

import { CircleCheck, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  UsernameField,
  type UsernameRule,
  type UsernameStatus,
} from "./component";

// 예제용으로 이미 가입된 아이디. 실제 서버에 묻지 않는다.
const taken = new Set(["admin", "lodge", "mistlake", "guest01"]);
const rules: UsernameRule[] = [
  {
    label: "4~16자로 입력해 주세요",
    test: (value) => value.length >= 4 && value.length <= 16,
  },
  {
    label: "영문 소문자로 시작해 주세요",
    test: (value) => /^[a-z]/.test(value),
  },
  {
    label: "영문 소문자, 숫자, 밑줄(_)만 써 주세요",
    test: (value) => /^[a-z0-9_]+$/.test(value),
  },
];
const checkDelay = 700;

export default function UsernameFieldDemo() {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const [checked, setChecked] = useState<{
    value: string;
    available: boolean;
  } | null>(null);
  const [created, setCreated] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const valid = rules.every((rule) => rule.test(value));

  useEffect(() => {
    if (!valid) return;
    // 입력이 멈춘 뒤 중복 여부를 확인하는 요청을 흉내 낸다.
    const timer = window.setTimeout(
      () => setChecked({ value, available: !taken.has(value) }),
      checkDelay,
    );
    return () => window.clearTimeout(timer);
  }, [value, valid]);

  useEffect(() => {
    if (created) done.current?.focus();
  }, [created]);

  const status: UsernameStatus | undefined = !valid
    ? undefined
    : checked?.value !== value
      ? { tone: "checking", message: "사용할 수 있는지 확인하고 있어요" }
      : checked.available
        ? { tone: "available", message: "사용할 수 있는 아이디예요" }
        : { tone: "taken", message: "이미 사용 중인 아이디예요" };
  const ruleError =
    touched && value !== "" && !valid
      ? "아이디 조건을 모두 맞춰 주세요."
      : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem =
      value === ""
        ? "아이디를 입력해 주세요."
        : !valid
          ? "아이디 조건을 모두 맞춰 주세요."
          : status?.tone === "checking"
            ? "확인이 끝난 뒤 다시 눌러 주세요."
            : status?.tone === "taken"
              ? "이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요."
              : undefined;
    if (problem) {
      setSubmitError(problem);
      input.current?.focus();
      return;
    }
    setCreated(value);
  }

  function restart() {
    setValue("");
    setTouched(false);
    setSubmitError(undefined);
    setCreated(null);
    requestAnimationFrame(() => input.current?.focus());
  }

  return (
    <section className="demo-surface id-scene">
      <div className="id-card">
        <p className="id-eyebrow">물안개 산장 예약</p>
        <h2>계정 만들기</h2>
        {created ? (
          <div className="id-done" ref={done} tabIndex={-1} role="status">
            <CircleCheck size={28} strokeWidth={2} aria-hidden />
            <p>
              <strong>{created}</strong> 아이디로 가입을 이어갈 수 있어요.
            </p>
            <small>예제라서 실제 계정은 만들지 않아요.</small>
            <button type="button" onClick={restart}>
              <RotateCcw size={15} aria-hidden />
              다른 아이디 입력
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={submit}>
            <UsernameField
              ref={input}
              label="아이디"
              value={value}
              onChange={(next) => {
                setValue(next);
                setSubmitError(undefined);
              }}
              onBlur={() => setTouched(true)}
              rules={rules}
              hint="영문 소문자로 시작하는 4~16자로 만들어 주세요. 가입 후에는 바꿀 수 없어요."
              status={status}
              error={submitError ?? ruleError}
            />
            <button type="submit" className="id-submit">
              다음
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
