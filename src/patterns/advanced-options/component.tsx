"use client";

import { ChevronDown, CircleAlert, RotateCcw } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import "./advanced-options.css";

type Props = {
  label: string;
  // 기본값에서 바꾼 항목을 짧게 적은 문장. 접혀 있어도 늘 보인다.
  summary: string;
  changedCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // 펼침 영역 안의 항목만 기본값으로 되돌린다.
  onReset: () => void;
  // 펼침 영역 안에 고칠 칸이 있으면 접힌 줄에도 표시한다.
  invalid?: boolean;
  resetLabel?: string;
  children: ReactNode;
};

// 버튼 설명으로 읽을 바뀐 수와 오류 여부. 둘 다 없으면 빈 문자열이다.
function stateText(changedCount: number, invalid: boolean) {
  const parts: string[] = [];
  if (changedCount > 0) parts.push(`기본값에서 ${changedCount}개 바꿈`);
  if (invalid) parts.push("고칠 곳 있음");
  return parts.join(", ");
}

export function AdvancedOptions({
  label,
  summary,
  changedCount,
  open,
  onOpenChange,
  onReset,
  invalid = false,
  resetLabel = "기본값으로",
  children,
}: Props) {
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [resetNotice, setResetNotice] = useState("");
  // 배지는 개수를 key로 두어 개수가 바뀔 때마다 새로 그려 다시 올라오게 한다.
  const changed = changedCount > 0;
  const state = stateText(changedCount, invalid);
  // 되돌린 뒤 다시 바꾸면 알림을 비운다.
  // 그래야 다음에 같은 개수를 되돌려도 알림이 다시 읽힌다.
  const notice = changed ? "" : resetNotice;
  const describedBy = state ? `${id}-state ${id}-summary` : `${id}-summary`;

  function reset() {
    setResetNotice(`${changedCount}개를 기본값으로 되돌렸어요.`);
    onReset();
    // 누른 버튼이 곧 비활성이 되므로 포커스를 펼침 버튼으로 옮긴다.
    toggle.current?.focus();
  }

  return (
    <div
      className="adv"
      data-open={open || undefined}
      data-invalid={invalid || undefined}
    >
      <h3 className="adv-heading">
        <button
          ref={toggle}
          type="button"
          className="adv-toggle"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          aria-describedby={describedBy}
          onClick={() => onOpenChange(!open)}
        >
          <ChevronDown
            className="adv-chevron"
            size={20}
            strokeWidth={2.2}
            aria-hidden
          />
          <span className="adv-label">{label}</span>
          {invalid && (
            <span className="adv-flag" aria-hidden>
              <CircleAlert size={15} strokeWidth={2.4} />
              고칠 곳
            </span>
          )}
          {changed && (
            <span key={changedCount} className="adv-badge" aria-hidden>
              <span className="adv-badge-long">기본값에서 </span>
              {changedCount}개 바꿈
            </span>
          )}
        </button>
      </h3>
      <span id={`${id}-state`} className="sr-only">
        {state}
      </span>
      <div className="adv-meta">
        <p id={`${id}-summary`} className="adv-summary">
          {summary}
        </p>
        <button
          type="button"
          className="adv-reset"
          disabled={!changed}
          aria-label={`${label} ${resetLabel} 되돌리기`}
          onClick={reset}
        >
          <RotateCcw size={15} strokeWidth={2.2} aria-hidden />
          {resetLabel}
        </button>
      </div>
      <div
        id={`${id}-panel`}
        className="adv-panel"
        role="group"
        aria-label={label}
        hidden={!open}
      >
        {children}
      </div>
      <p className="sr-only" role="status">
        {notice}
      </p>
    </div>
  );
}
