"use client";
import { useRef, useEffect, useState } from "react";
export function LoadingButton({
  run,
  label,
}: {
  run: (signal: AbortSignal) => Promise<void>;
  label: string;
}) {
  const current = useRef<AbortController | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "success" | "error">(
    "idle",
  );
  useEffect(() => () => current.current?.abort(), []);
  async function start() {
    if (current.current) return;
    const control = new AbortController();
    current.current = control;
    setState("busy");
    try {
      await run(control.signal);
      if (!control.signal.aborted) setState("success");
    } catch {
      if (!control.signal.aborted) setState("error");
    } finally {
      current.current = null;
    }
  }
  return (
    <>
      <button
        type="button"
        className="action-button primary"
        aria-disabled={state === "busy"}
        aria-busy={state === "busy"}
        onClick={start}
      >
        {state === "busy"
          ? "저장 중…"
          : state === "error"
            ? "다시 시도"
            : label}
      </button>
      <p role="status">
        {state === "error"
          ? "초안을 저장하지 못했습니다."
          : state === "success"
            ? "초안을 저장했습니다."
            : ""}
      </p>
    </>
  );
}
