"use client";
import { Copy } from "lucide-react";
import { useCopyText } from "@/patterns/copy-button/component";

export function CopySource({ raw, name }: { raw: string; name: string }) {
  const { status, copy } = useCopyText(raw);
  return (
    <div className="copy-source">
      <div>
        <button
          type="button"
          onClick={copy}
          disabled={status === "busy"}
          aria-label={name + " 복사"}
        >
          <Copy size={14} aria-hidden />
          복사
        </button>
        <span role="status">
          {status === "done"
            ? "복사했습니다."
            : status === "failed"
              ? "복사할 수 없습니다. 아래 원문을 선택해 복사하세요."
              : ""}
        </span>
      </div>
      {status === "failed" && (
        <textarea
          aria-label={name + " 복사용 원문"}
          value={raw}
          readOnly
          rows={4}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
