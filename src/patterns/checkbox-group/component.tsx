"use client";

import { useEffect, useRef } from "react";

export function CheckboxGroup({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: readonly string[];
  selected: readonly string[];
  onChange: (selected: string[]) => void;
}) {
  const master = useRef<HTMLInputElement>(null);
  const selection = new Set(selected);
  const checked = options.filter((option) => selection.has(option));
  const all = checked.length > 0 && checked.length === options.length;
  const mixed = checked.length > 0 && !all;

  useEffect(() => {
    if (master.current) master.current.indeterminate = mixed;
  }, [mixed]);

  return (
    <fieldset className="print-options">
      <legend>{label}</legend>
      <label className="lab-check print-master">
        <input
          type="checkbox"
          ref={master}
          checked={all}
          disabled={!options.length}
          onChange={(event) =>
            onChange(event.target.checked ? [...options] : [])
          }
        />
        전체 선택
      </label>
      {options.map((option) => (
        <label key={option} className="lab-check">
          <input
            type="checkbox"
            value={option}
            checked={selection.has(option)}
            onChange={(event) =>
              onChange(
                event.target.checked
                  ? [...checked, option]
                  : checked.filter((item) => item !== option),
              )
            }
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}
