"use client";

import { CircleCheck, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PasswordField, type PasswordRule } from "./component";

// 예제용 아이디. 비밀번호에 아이디가 들어가지 않았는지 확인할 때 쓴다.
const username = "lake_walker";
const rules: PasswordRule[] = [
  {
    label: "8~64자로 입력해 주세요",
    test: (value) => value.length >= 8 && value.length <= 64,
  },
  { label: "영문을 넣어 주세요", test: (value) => /[a-z]/i.test(value) },
  { label: "숫자를 넣어 주세요", test: (value) => /\d/.test(value) },
  {
    label: "아이디가 들어가지 않게 해 주세요",
    test: (value) =>
      value !== "" && !value.toLowerCase().includes(username.toLowerCase()),
  },
];

export default function PasswordFieldDemo() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState({ password: false, confirm: false });
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const passwordInput = useRef<HTMLInputElement>(null);
  const confirmInput = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const valid = rules.every((rule) => rule.test(password));
  const matches = confirm !== "" && confirm === password;

  useEffect(() => {
    if (saved) done.current?.focus();
  }, [saved]);

  const passwordError =
    submitted && password === ""
      ? "비밀번호를 입력해 주세요."
      : (submitted || touched.password) && password !== "" && !valid
        ? "비밀번호 조건을 모두 맞춰 주세요."
        : undefined;
  const confirmError =
    submitted && confirm === ""
      ? "비밀번호를 한 번 더 입력해 주세요."
      : (submitted || touched.confirm) && confirm !== "" && !matches
        ? "비밀번호가 서로 달라요."
        : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!valid) passwordInput.current?.focus();
    else if (!matches) confirmInput.current?.focus();
    else setSaved(true);
  }

  function restart() {
    setPassword("");
    setConfirm("");
    setTouched({ password: false, confirm: false });
    setSubmitted(false);
    setSaved(false);
    requestAnimationFrame(() => passwordInput.current?.focus());
  }

  return (
    <section className="demo-surface pw-scene">
      <div className="pw-card">
        <p className="pw-eyebrow">물안개 산장 예약</p>
        <h2>비밀번호 설정</h2>
        <p className="pw-account">
          아이디 <b>{username}</b>
        </p>
        {saved ? (
          <div className="pw-done" ref={done} tabIndex={-1} role="status">
            <CircleCheck size={28} strokeWidth={2} aria-hidden />
            <p>비밀번호를 설정했어요.</p>
            <small>예제라서 실제로 저장하지 않아요.</small>
            <button type="button" onClick={restart}>
              <RotateCcw size={15} aria-hidden />
              처음부터 다시
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={submit}>
            {/* 비밀번호 관리자가 어느 계정의 비밀번호인지 알 수 있게 한다. */}
            <input
              type="text"
              name="username"
              autoComplete="username"
              value={username}
              readOnly
              hidden
            />
            <PasswordField
              ref={passwordInput}
              label="새 비밀번호"
              name="new-password"
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
              onBlur={() =>
                setTouched((state) => ({ ...state, password: true }))
              }
              rules={rules}
              hint="영문과 숫자를 섞어 8자 이상으로 만들어 주세요."
              error={passwordError}
            />
            <PasswordField
              ref={confirmInput}
              label="새 비밀번호 확인"
              name="confirm-password"
              autoComplete="new-password"
              value={confirm}
              onChange={setConfirm}
              onBlur={() =>
                setTouched((state) => ({ ...state, confirm: true }))
              }
              hint="확인을 위해 한 번 더 입력해 주세요."
              error={confirmError}
              success={matches ? "비밀번호가 일치해요." : undefined}
            />
            <button type="submit" className="pw-submit">
              비밀번호 설정
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
