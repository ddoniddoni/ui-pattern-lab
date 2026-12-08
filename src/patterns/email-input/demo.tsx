"use client";

import { CircleCheck, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { EmailInput, suggestDomain } from "./component";

// 자주 쓰는 메일 도메인. 목록에 없는 도메인도 그대로 받는다.
const domains = [
  "naver.com",
  "gmail.com",
  "daum.net",
  "hanmail.net",
  "kakao.com",
  "nate.com",
  "icloud.com",
];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function EmailInputDemo() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  // 오타 안내를 한 번 보여 준 주소. 같은 주소로 다시 제출하면 그대로 보낸다.
  const [warned, setWarned] = useState<string>();
  const [sent, setSent] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem =
      value === ""
        ? "이메일 주소를 입력해 주세요."
        : !emailPattern.test(value)
          ? "이메일 주소 형식을 확인해 주세요. 예: lake@naver.com"
          : undefined;
    if (problem) {
      setError(problem);
      input.current?.focus();
      return;
    }
    if (suggestDomain(value, domains) && warned !== value) {
      setWarned(value);
      input.current?.focus();
      return;
    }
    setSent(value);
  }

  function restart() {
    setValue("");
    setError(undefined);
    setWarned(undefined);
    setSent(null);
    requestAnimationFrame(() => input.current?.focus());
  }

  return (
    <section className="demo-surface email-scene">
      <div className="email-card">
        <p className="email-eyebrow">물안개 산장 예약</p>
        <h2>예약 확인 메일</h2>
        {sent ? (
          <div className="email-done" ref={done} tabIndex={-1} role="status">
            <CircleCheck size={28} strokeWidth={2} aria-hidden />
            <p>
              <strong>{sent}</strong> 주소로 예약 확인 메일을 보낼게요.
            </p>
            <small>예제라서 실제로 보내지 않아요.</small>
            <button type="button" onClick={restart}>
              <RotateCcw size={15} aria-hidden />
              다른 주소 입력
            </button>
          </div>
        ) : (
          <>
            <p className="email-lead">
              예약 내용과 체크인 안내를 받을 메일 주소를 알려 주세요.
            </p>
            <dl className="email-stay">
              <dt>객실</dt>
              <dd>호숫가 별채</dd>
              <dt>일정</dt>
              <dd>12월 19일부터 2박</dd>
            </dl>
            <form noValidate onSubmit={submit}>
              <EmailInput
                ref={input}
                label="이메일 주소"
                value={value}
                onChange={(next) => {
                  setValue(next);
                  setError(undefined);
                }}
                domains={domains}
                hint="@를 입력하면 자주 쓰는 도메인을 골라 넣을 수 있어요."
                error={error}
              />
              <button type="submit" className="email-submit">
                확인 메일 받기
              </button>
            </form>
            <small className="email-note">
              예제라서 실제로 메일을 보내지 않아요.
            </small>
          </>
        )}
      </div>
    </section>
  );
}
