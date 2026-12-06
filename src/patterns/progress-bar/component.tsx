"use client";

import { useId } from "react";

export function ProgressBar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  const id = useId();
  return (
    <div className="print-progress">
      <label htmlFor={id}>{label}</label>
      <strong aria-hidden="true">{Math.round((value / max) * 100)}%</strong>
      <progress id={id} max={max} value={value} />
    </div>
  );
}
