"use client";
import { useId, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
export function FilePicker({
  onChange,
}: {
  onChange: (file: File | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null),
    id = useId();
  const [file, setFile] = useState<File | null>(null),
    [error, setError] = useState("");
  function choose(next?: File) {
    if (!next) return;
    const message = !["image/png", "image/jpeg"].includes(next.type)
      ? "PNG 또는 JPEG를 선택하세요."
      : next.size > 5 * 1024 * 1024
        ? "5 MiB 이하의 파일을 선택하세요."
        : "";
    setError(message);
    if (!message) {
      setFile(next);
      onChange(next);
    }
    if (input.current) input.current.value = "";
  }
  return (
    <div className="lab-form">
      <div
        className="lab-drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          choose(e.dataTransfer.files[0]);
        }}
      >
        <label className="action-button" htmlFor={id}>
          <ImagePlus size={16} aria-hidden />
          표지 이미지 선택
          <input
            ref={input}
            id={id}
            type="file"
            accept="image/png,image/jpeg"
            aria-describedby={id + "-help"}
            onChange={(e) => choose(e.target.files?.[0])}
          />
        </label>
        <small id={id + "-help"}>
          PNG, JPEG 한 장을 끌어놓거나 선택하세요. 최대 5 MiB.
        </small>
      </div>
      {error && (
        <p role="alert" className="lab-error">
          {error}
        </p>
      )}
      {file && (
        <div className="lab-file">
          <p>
            {file.name} ({file.size.toLocaleString("ko-KR")}바이트)
          </p>
          <button
            type="button"
            className="action-button"
            onClick={() => {
              setFile(null);
              onChange(null);
              setError("");
              input.current?.focus();
            }}
          >
            제거
          </button>
        </div>
      )}
    </div>
  );
}
