"use client";

import { CircleCheck, MessageSquareText, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { OtpInput } from "./component";

// 예제 문자에 차례로 보여 줄 인증번호. 실제로 문자를 보내지 않는다.
const codes = ["482915", "730264", "195837"];
const codeLength = 6;
const validFor = 180;
const resendAfter = 30;
const maxTries = 5;
const resentNotice = "새 인증번호를 보냈어요. 예제 문자를 확인해 주세요.";

function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function OtpInputDemo() {
  const [round, setRound] = useState(0);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [triesLeft, setTriesLeft] = useState(maxTries);
  const [remaining, setRemaining] = useState(validFor);
  const [verified, setVerified] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const code = codes[round % codes.length];
  const expired = remaining === 0;
  const locked = triesLeft === 0;
  const blocked = expired || locked;
  // 처음 30초는 다시 받기를 막는다. 입력 횟수를 넘기면 바로 받을 수 있다.
  const resendWait = locked
    ? 0
    : Math.max(0, remaining - (validFor - resendAfter));

  useEffect(() => {
    if (verified || expired) return;
    const timer = window.setInterval(
      () => setRemaining((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [verified, expired]);

  useEffect(() => {
    if (verified) done.current?.focus();
  }, [verified]);

  const blockError = expired
    ? "시간이 지났어요. 인증번호를 다시 받아 주세요."
    : locked
      ? "입력 횟수를 넘었어요. 인증번호를 다시 받아 주세요."
      : undefined;
  // 남은 시간은 매초 바뀌므로 1분과 30초가 남았을 때만 화면 읽기 도구에 알린다.
  const timeNotice =
    verified || expired
      ? ""
      : remaining <= 30
        ? "30초 남았어요."
        : remaining <= 60
          ? "1분 남았어요."
          : "";

  function verify(entered: string) {
    if (blocked) return;
    if (entered === code) {
      setVerified(true);
      return;
    }
    const left = triesLeft - 1;
    setTriesLeft(left);
    setValue("");
    setError(left > 0 ? `인증번호가 달라요. 남은 기회 ${left}번` : undefined);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (blocked) return;
    if (value.length < codeLength) {
      setError(`인증번호 ${codeLength}자리를 모두 입력해 주세요.`);
      input.current?.focus();
      return;
    }
    verify(value);
  }

  function reset(nextRound: number, message?: string) {
    setRound(nextRound);
    setValue("");
    setError(undefined);
    setNotice(message);
    setTriesLeft(maxTries);
    setRemaining(validFor);
    setVerified(false);
    requestAnimationFrame(() => input.current?.focus());
  }

  return (
    <section className="demo-surface otp-scene">
      <div className="otp-card">
        <p className="otp-eyebrow">물안개 산장 예약</p>
        <h2>휴대폰 인증</h2>
        {verified ? (
          <div className="otp-done" ref={done} tabIndex={-1} role="status">
            <CircleCheck size={28} strokeWidth={2} aria-hidden />
            <p>휴대폰 인증을 마쳤어요.</p>
            <small>예제라서 실제로 인증하지 않아요.</small>
            <button type="button" onClick={() => reset(0)}>
              <RotateCcw size={15} aria-hidden />
              처음부터 다시
            </button>
          </div>
        ) : (
          <>
            <p className="otp-lead">
              <b>010-****-5678</b>로 보낸 인증번호를 입력해 주세요.
            </p>
            <figure className="otp-sms">
              <figcaption>
                <MessageSquareText size={15} aria-hidden />
                예제 문자
              </figcaption>
              <p>
                [물안개 산장] 인증번호 <strong>{code}</strong>를 입력해 주세요.
              </p>
            </figure>
            <form noValidate onSubmit={submit}>
              <OtpInput
                ref={input}
                label={`인증번호 ${codeLength}자리`}
                length={codeLength}
                value={value}
                onChange={(next) => {
                  setValue(next);
                  setError(undefined);
                  setNotice(undefined);
                }}
                onComplete={verify}
                readOnly={blocked}
                hint={
                  notice ?? "문자 앱의 자동 채우기나 붙여넣기를 써도 돼요."
                }
                error={blockError ?? error}
              />
              <div className="otp-meta">
                <p className="otp-timer" data-expired={expired || undefined}>
                  남은 시간 <time>{clock(remaining)}</time>
                </p>
                <button
                  type="button"
                  className="otp-resend"
                  disabled={resendWait > 0}
                  onClick={() => reset(round + 1, resentNotice)}
                >
                  {resendWait > 0
                    ? `${resendWait}초 뒤 다시 받기`
                    : "인증번호 다시 받기"}
                </button>
              </div>
              <p className="otp-hidden" aria-live="polite">
                {timeNotice}
              </p>
              <button type="submit" className="otp-submit" disabled={blocked}>
                인증하기
              </button>
            </form>
            <small className="otp-note">
              예제라서 실제 문자는 보내지 않아요.
            </small>
          </>
        )}
      </div>
    </section>
  );
}
