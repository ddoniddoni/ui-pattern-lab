"use client";
import { useState } from "react";
export function useCopyText(text: string) {
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "failed">(
    "idle",
  );
  async function copy() {
    setStatus("busy");
    try {
      await navigator.clipboard.writeText(text);
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  }
  return { status, copy };
}
export function CopyButton({ text, label }: { text: string; label: string }) {
  const { status, copy } = useCopyText(text);
  return (
    <div className="lab-form">
      <button
        type="button"
        className="action-button"
        disabled={status === "busy"}
        onClick={copy}
      >
        {label}
      </button>
      <p role="status">
        {status === "done"
          ? "복사했습니다."
          : status === "failed"
            ? "자동 복사가 차단되었습니다. 원문을 선택해 복사하세요."
            : ""}
      </p>
      {status === "failed" && (
        <label className="lab-field">
          복사용 원문
          <textarea readOnly value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </div>
  );
}
