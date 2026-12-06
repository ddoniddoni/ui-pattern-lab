"use client";

import { useRef, useState } from "react";
import { Settings2 } from "lucide-react";
import { Toast, type Notice } from "./component";

export default function ToastDemo() {
  const [wide, setWide] = useState(false);
  const [savedWide, setSavedWide] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const revision = useRef(0);
  const saveButton = useRef<HTMLButtonElement>(null);
  const toaster = useRef<HTMLDivElement>(null);

  function save() {
    setSavedWide(wide);
    setNotice({
      id: ++revision.current,
      text: wide ? "넓은 간격으로 저장했어요." : "기본 간격으로 저장했어요.",
    });
  }

  function dismiss() {
    if (toaster.current?.contains(document.activeElement))
      saveButton.current?.focus();
    setNotice(null);
  }

  return (
    <div className="demo-surface toast-surface">
      <section className="sample-note" aria-label="읽기 설정 예제">
        <div className="sample-title">
          <Settings2 aria-hidden size={19} />
          <h2>읽기 설정</h2>
        </div>
        <label className="spacing-option">
          <input
            type="checkbox"
            checked={wide}
            onChange={(event) => setWide(event.target.checked)}
          />
          문단 간격 넓게
        </label>
        <p>
          저장한 간격 <strong>{savedWide ? "넓게" : "기본"}</strong>
        </p>
        <button
          type="button"
          className="action-button primary"
          ref={saveButton}
          onClick={save}
        >
          설정 저장
        </button>
      </section>
      <div className="toast-slot" ref={toaster}>
        <Toast notice={notice} onDismiss={dismiss} />
      </div>
    </div>
  );
}
