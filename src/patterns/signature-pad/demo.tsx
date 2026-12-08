"use client";

import { CircleCheck, PenLine, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  SignaturePad,
  type SignatureMode,
  type SignatureValue,
} from "./component";
import { signaturePath, signatureReady } from "./signature-strokes";

// 예제 체크인 정보. 서명은 화면에만 보여 주고 저장하거나 보내지 않는다.
const minLength = 1.2;
const rules = [
  { id: "quiet", text: "밤 10시부터 아침 7시까지는 조용히 지내 주세요." },
  {
    id: "fire",
    text: "객실과 데크에서는 불을 쓰지 않아요. 바비큐는 마당 화로에서만 해요.",
  },
  {
    id: "checkout",
    text: "체크아웃은 12월 9일 오전 11시예요. 열쇠는 프런트에 돌려주세요.",
  },
];
const blank: SignatureValue = { strokes: [], name: "" };

type Signed = { mode: SignatureMode; value: SignatureValue };

function problemFor(value: SignatureValue, mode: SignatureMode) {
  if (mode === "type")
    return value.name.trim() === ""
      ? "서명에 쓸 이름을 입력해 주세요."
      : "이름을 2글자 이상 입력해 주세요.";
  return value.strokes.length === 0
    ? "서명을 그리거나 이름으로 서명해 주세요."
    : "서명이 너무 짧아요. 조금 더 길게 써 주세요.";
}

function Preview({ signed }: { signed: Signed }) {
  const { mode, value } = signed;
  return (
    <figure className="checkin-preview">
      {mode === "draw" ? (
        <svg
          viewBox="0 0 200 100"
          role="img"
          aria-label={`그린 서명, 획 ${value.strokes.length}개`}
        >
          <path d={signaturePath(value.strokes)} />
        </svg>
      ) : (
        <span className="signature-script">{value.name.trim()}</span>
      )}
      <figcaption>2026년 12월 8일 체크인, 302호 숲속 방</figcaption>
    </figure>
  );
}

export default function SignaturePadDemo() {
  const [value, setValue] = useState<SignatureValue>(blank);
  const [mode, setMode] = useState<SignatureMode>("draw");
  const [error, setError] = useState<string>();
  const [signed, setSigned] = useState<Signed | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const returning = useRef(false);

  useEffect(() => {
    if (signed) {
      done.current?.focus();
      return;
    }
    if (!returning.current) return;
    // 서명을 고치러 돌아오면 고른 서명 방법에 포커스를 둔다.
    returning.current = false;
    const picked = form.current?.querySelector<HTMLElement>(
      '[role="radio"][aria-checked="true"]',
    );
    picked?.focus();
  }, [signed]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!signatureReady(value, mode, minLength)) {
      setError(problemFor(value, mode));
      if (mode === "type") nameInput.current?.focus();
      return;
    }
    setSigned({ mode, value });
  }

  function edit() {
    returning.current = true;
    setSigned(null);
  }

  return (
    <section className="demo-surface checkin-scene">
      <div className="checkin-card">
        <p className="checkin-eyebrow">물안개 산장 체크인</p>
        <h2>이용 수칙 동의</h2>
        <p className="checkin-lead">
          김하늘 님, 12월 8일부터 1박 머무르세요. 수칙을 읽고 서명해 주세요.
        </p>
        {signed ? (
          <div className="checkin-done" ref={done} tabIndex={-1} role="status">
            <CircleCheck size={28} strokeWidth={2} aria-hidden />
            <p>
              <strong>이용 수칙에 동의했어요.</strong> 아래 서명으로 체크인을
              이어 가요.
            </p>
            <Preview signed={signed} />
            <small>예제라서 서명을 저장하거나 보내지 않아요.</small>
            <button type="button" onClick={edit}>
              <RotateCcw size={15} aria-hidden />
              서명 고치기
            </button>
          </div>
        ) : (
          <form ref={form} noValidate onSubmit={submit}>
            <ol className="checkin-rules" aria-label="이용 수칙">
              {rules.map((rule) => (
                <li key={rule.id}>{rule.text}</li>
              ))}
            </ol>
            <SignaturePad
              ref={nameInput}
              label="서명"
              value={value}
              onChange={(next) => {
                setValue(next);
                setError(undefined);
              }}
              mode={mode}
              onModeChange={(next) => {
                setMode(next);
                setError(undefined);
              }}
              minLength={minLength}
              error={error}
            />
            <button type="submit" className="checkin-submit">
              <PenLine size={17} aria-hidden />
              동의하고 체크인
            </button>
            <small className="checkin-note">
              예제라서 서명을 저장하거나 보내지 않아요.
            </small>
          </form>
        )}
      </div>
    </section>
  );
}
