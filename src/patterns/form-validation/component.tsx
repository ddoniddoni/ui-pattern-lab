"use client";
import { useState, useRef, useId, type FormEvent, type Ref } from "react";
function RequiredField({
  label,
  type = "text",
  value,
  onChange,
  error,
  inputRef,
}: {
  label: string;
  type?: "text" | "email";
  value: string;
  onChange: (value: string) => void;
  error: string;
  inputRef: Ref<HTMLInputElement>;
}) {
  const id = useId();
  return (
    <div className="lab-field">
      <label htmlFor={id}>{label} (필수)</label>
      <input
        id={id}
        ref={inputRef}
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-error" : undefined}
      />
      <small id={id + "-error"} className="lab-error">
        {error}
      </small>
    </div>
  );
}
export function WorkshopForm({
  onSuccess,
}: {
  onSuccess: (name: string) => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [attempted, setAttempted] = useState(false);
  const nameError = name.trim() ? "" : "이름을 입력하세요.";
  const emailError = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ? ""
    : "이메일 주소를 확인하세요.";
  const errors = [nameError, emailError].filter(Boolean);
  function submit(e: FormEvent) {
    e.preventDefault();
    setAttempted(true);
    if (errors.length) {
      (nameError ? nameRef : emailRef).current?.focus();
      return;
    }
    onSuccess(name.trim());
  }
  return (
    <form noValidate onSubmit={submit} className="lab-form">
      <RequiredField
        label="참가자 이름"
        value={name}
        onChange={setName}
        inputRef={nameRef}
        error={attempted ? nameError : ""}
      />
      <RequiredField
        label="이메일"
        type="email"
        value={email}
        onChange={setEmail}
        inputRef={emailRef}
        error={attempted ? emailError : ""}
      />
      <div className="lab-submit">
        <button className="action-button primary" type="submit">
          참가 신청
        </button>
        {attempted && errors.length > 0 && (
          <div className="lab-error" role="alert">
            입력 오류 {errors.length}개
            <span className="sr-only"> {errors.join(" ")}</span>
          </div>
        )}
      </div>
    </form>
  );
}
