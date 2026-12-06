"use client";

import { ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import type { ReactNode } from "react";
import { useHydrated } from "./use-hydrated";

export function SiteTheme({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      storageKey="ui-pattern-lab-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}

export function ThemeSelect() {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const value = hydrated ? (theme ?? "system") : "system";
  const Icon = value === "system" ? Monitor : value === "light" ? Sun : Moon;
  return (
    <label className="theme-picker">
      <Icon aria-hidden size={16} />
      <select
        aria-label="사이트 테마"
        value={value}
        disabled={!hydrated}
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="system">시스템</option>
        <option value="light">라이트</option>
        <option value="dark">다크</option>
      </select>
      <ChevronDown aria-hidden size={13} />
    </label>
  );
}
