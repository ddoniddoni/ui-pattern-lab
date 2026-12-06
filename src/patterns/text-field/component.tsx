"use client";
import { useId, type InputHTMLAttributes } from "react";
type Props = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "onBlur" | "required" | "disabled" | "maxLength"
> & { label: string; hint: string; error?: string };
export function TextField({ label, hint, error, ...props }: Props) {
  const id = useId();
  return (
    <div className="lab-field">
      <label htmlFor={id}>
        {label}
        {props.required && " (필수)"}
      </label>
      <input
        id={id}
        {...props}
        aria-invalid={!!error}
        aria-describedby={id + "-hint"}
      />
      <small
        id={id + "-hint"}
        className={error ? "lab-error" : undefined}
        aria-live="polite"
      >
        {error || hint}
      </small>
    </div>
  );
}
