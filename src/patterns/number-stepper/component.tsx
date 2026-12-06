"use client";

import { useId, useState } from "react";

export function NumberStepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number | null;
  min: number;
  max: number;
  onChange: (value: number | null) => void;
}) {
  const id = useId();
  // Preserve invalid text for correction without using it in calculations.
  const [draft, setDraft] = useState("");
  const valid = value !== null;
  return (
    <div className="lab-field">
      <label htmlFor={id}>{label}</label>
      <div className="print-stepper">
        <button
          type="button"
          className="action-button"
          aria-label={label + " 줄이기"}
          disabled={!valid || value === min}
          onClick={() => {
            if (valid) onChange(value - 1);
          }}
        >
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          required
          min={min}
          max={max}
          step={1}
          value={value ?? draft}
          aria-invalid={!valid}
          aria-describedby={id + "-hint"}
          onChange={(event) => {
            const input = event.currentTarget;
            if (input.validity.valid) {
              onChange(input.valueAsNumber);
            } else {
              setDraft(input.value);
              onChange(null);
            }
          }}
        />
        <button
          type="button"
          className="action-button"
          aria-label={label + " 늘리기"}
          disabled={!valid || value === max}
          onClick={() => {
            if (valid) onChange(value + 1);
          }}
        >
          +
        </button>
      </div>
      <small id={id + "-hint"} className={valid ? undefined : "lab-error"}>
        {min}부터 {max}까지 정수로 입력하세요.
      </small>
    </div>
  );
}
