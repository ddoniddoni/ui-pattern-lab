"use client";

import {
  CircleCheck,
  CircleX,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { formatPhone, PhoneInput } from "./component";

const hint = "숫자만 입력하면 돼요. 하이픈은 자동으로 들어가요.";

// 02는 9자리부터, 010은 11자리, 그 밖의 번호는 10자리부터 완성된 번호로 본다.
function isComplete(digits: string) {
  if (digits.startsWith("02")) return digits.length >= 9;
  if (digits.startsWith("010")) return digits.length === 11;
  return digits.length >= 10;
}

function phoneProblem(digits: string) {
  if (digits === "") return "휴대폰 번호를 입력해 주세요.";
  if (!digits.startsWith("0")) return "0으로 시작하는 번호를 입력해 주세요.";
  if (!isComplete(digits)) return "번호를 끝까지 입력해 주세요.";
  // 예약 확인 문자를 받아야 하므로 지역번호는 받지 않는다.
  if (!digits.startsWith("01"))
    return "문자를 받을 수 있는 휴대폰 번호를 입력해 주세요.";
  return undefined;
}

export default function PhoneInputDemo() {
  const nameId = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [phoneError, setPhoneError] = useState<string>();
  const [booked, setBooked] = useState<{ name: string; phone: string } | null>(
    null,
  );
  const nameInput = useRef<HTMLInputElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (booked) done.current?.focus();
  }, [booked]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    const nameProblem = trimmed ? undefined : "예약자 이름을 입력해 주세요.";
    const numberProblem = phoneProblem(phone);
    setNameError(nameProblem);
    setPhoneError(numberProblem);
    if (nameProblem) {
      nameInput.current?.focus();
      return;
    }
    if (numberProblem) {
      phoneInput.current?.focus();
      return;
    }
    setBooked({ name: trimmed, phone });
  }

  function restart() {
    setName("");
    setPhone("");
    setNameError(undefined);
    setPhoneError(undefined);
    setBooked(null);
    requestAnimationFrame(() => nameInput.current?.focus());
  }

  return (
    <section className="demo-surface phone-scene">
      <div className="phone-card">
        <p className="phone-eyebrow">물안개 산장 예약</p>
        <h2>예약자 정보</h2>
        {booked ? (
          <div className="phone-done" ref={done} tabIndex={-1} role="status">
            <CircleCheck size={28} strokeWidth={2} aria-hidden />
            <p>
              <strong>{booked.name}</strong>님, 예약 확인 문자를 이 번호로
              보낼게요.
            </p>
            <p className="phone-number">{formatPhone(booked.phone)}</p>
            <figure className="phone-sms">
              <figcaption>
                <MessageSquareText size={15} aria-hidden />
                보낼 문자 미리보기
              </figcaption>
              <p>
                [물안개 산장] {booked.name}님, 12월 19일(토) 숲속 별채 1박
                예약을 받았어요.
              </p>
            </figure>
            <small>예제라서 실제로 보내지 않아요.</small>
            <button type="button" onClick={restart}>
              <RotateCcw size={15} aria-hidden />
              처음부터 다시
            </button>
          </div>
        ) : (
          <>
            <p className="phone-lead">
              <b>12월 19일(토) 숲속 별채 1박</b> 예약을 마무리할게요. 확인
              문자를 받을 연락처를 적어 주세요.
            </p>
            <form noValidate onSubmit={submit}>
              <div
                className="phone-name"
                data-invalid={nameError ? true : undefined}
              >
                <label htmlFor={nameId}>예약자 이름</label>
                <input
                  ref={nameInput}
                  id={nameId}
                  name="name"
                  type="text"
                  value={name}
                  autoComplete="name"
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={`${nameId}-message`}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError(undefined);
                  }}
                />
                <p
                  id={`${nameId}-message`}
                  className="phone-name-message"
                  aria-live="polite"
                >
                  {nameError && (
                    <CircleX size={16} strokeWidth={2.2} aria-hidden />
                  )}
                  {nameError}
                </p>
              </div>
              <PhoneInput
                ref={phoneInput}
                label="휴대폰 번호"
                value={phone}
                onChange={(digits) => {
                  setPhone(digits);
                  setPhoneError(undefined);
                }}
                hint={hint}
                error={phoneError}
              />
              <button type="submit" className="phone-submit">
                예약 확인 문자 받기
              </button>
            </form>
            <small className="phone-note">
              예제라서 실제로 문자를 보내지 않아요.
            </small>
          </>
        )}
      </div>
    </section>
  );
}
