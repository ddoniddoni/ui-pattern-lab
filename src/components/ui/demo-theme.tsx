"use client";

import { Moon, Sun } from "lucide-react";

export type DemoTheme = "light" | "dark";

const choices = [
  { value: "light", label: "라이트", Icon: Sun },
  { value: "dark", label: "다크", Icon: Moon },
] as const;

export function DemoThemePicker({
  theme,
  onChange,
}: {
  theme: DemoTheme;
  onChange: (theme: DemoTheme) => void;
}) {
  return (
    <div className="demo-themes" role="group" aria-label="데모 테마">
      {choices.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => onChange(value)}
        >
          <Icon size={15} aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}
