"use client";
import { useState } from "react";
import { LoadingButton } from "./component";
export default function LoadingDemo() {
  const [fail, setFail] = useState(false);
  async function save(signal: AbortSignal) {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 800);
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          reject(new Error("작업 취소"));
        },
        { once: true },
      );
    });
    if (fail) {
      setFail(false);
      throw new Error("샘플 오류");
    }
  }
  return (
    <section className="demo-surface lab-scene tone-sage">
      <div className="lab-paper">
        <h2>원고 저장</h2>
        <p>답사 기록 초안</p>
        <label className="lab-check">
          <input
            type="checkbox"
            checked={fail}
            onChange={(e) => setFail(e.target.checked)}
          />
          다음 저장 실패 재현
        </label>
        <LoadingButton label="초안 저장" run={save} />
      </div>
    </section>
  );
}
