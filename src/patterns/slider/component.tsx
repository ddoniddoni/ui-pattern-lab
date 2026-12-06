"use client";

import { useId } from "react";

export function Slider({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="print-slider">
      <label htmlFor={id}>{label}</label>
      <strong aria-hidden="true">
        {value}
        {unit}
      </strong>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={value + unit}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      <small>
        {min}
        {unit}
      </small>
      <small>
        {max}
        {unit}
      </small>
    </div>
  );
}
