"use client";

import { AlertTriangle, CircleX, Plus, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
  type Ref,
} from "react";
import "./tag-input.css";

type Props = {
  label: string;
  tags: readonly string[];
  onChange: (tags: string[]) => void;
  max?: number;
  maxLength?: number;
  suggestions?: readonly string[];
  error?: string;
  hint?: string;
  placeholder?: string;
  ref?: Ref<HTMLInputElement>;
};

// 쉼표(전각 포함)와 줄바꿈을 태그 구분자로 본다.
const separator = /[,，\r\n]/;
const flashFor = 1200;

// 앞뒤 공백을 지우고 사이 공백은 하나로 줄인다.
function clean(text: string) {
  return text.normalize("NFC").trim().replace(/\s+/g, " ");
}

// 중복 비교에 쓰는 값. 대소문자와 공백 차이를 무시한다.
function keyOf(text: string) {
  return clean(text).toLowerCase();
}

// 이모지처럼 두 단위로 저장되는 글자도 한 글자로 센다.
function lengthOf(text: string) {
  return Array.from(text).length;
}

export function TagInput({
  label,
  tags,
  onChange,
  max = 10,
  maxLength = 20,
  suggestions = [],
  error,
  hint,
  placeholder,
  ref,
}: Props) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ key: string } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const suggestList = useRef<HTMLUListElement>(null);
  const keys = new Set(tags.map(keyOf));
  const remaining = suggestions.filter((item) => !keys.has(keyOf(item)));
  const draftLength = lengthOf(clean(draft));
  const selectedTag = selected === null ? undefined : tags[selected];
  const full = tags.length >= max;

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), flashFor);
    return () => window.clearTimeout(timer);
  }, [flash]);

  function focusInput() {
    document.getElementById(id)?.focus();
  }

  // 후보를 차례로 넣고, 넣지 못한 이유 중 하나만 메시지 줄에 남긴다.
  function add(candidates: readonly string[]) {
    const next = [...tags];
    const seen = new Set(keys);
    const added: string[] = [];
    let duplicate: string | undefined;
    let tooLong = 0;
    let overMax = 0;
    for (const candidate of candidates) {
      const tag = clean(candidate);
      if (!tag) continue;
      const key = keyOf(tag);
      if (seen.has(key)) {
        duplicate ??= next.find((item) => keyOf(item) === key);
        continue;
      }
      if (lengthOf(tag) > maxLength) {
        tooLong += 1;
        continue;
      }
      if (next.length >= max) {
        overMax += 1;
        continue;
      }
      next.push(tag);
      seen.add(key);
      added.push(tag);
    }

    const failed = tooLong + overMax;
    const rest =
      added.length > 0 && failed > 0 ? ` ${failed}개는 넣지 못했어요.` : "";
    setNotice(
      overMax > 0
        ? `키워드는 ${max}개까지 넣을 수 있어요.${rest}`
        : tooLong > 0
          ? `키워드는 ${maxLength}자까지 쓸 수 있어요.${rest}`
          : duplicate
            ? `‘${duplicate}’ 키워드는 이미 있어요.`
            : null,
    );
    if (duplicate) setFlash({ key: keyOf(duplicate) });
    setSelected(null);
    if (added.length > 0) {
      onChange(next);
      setAnnouncement(
        added.length === 1
          ? `${added[0]} 태그를 추가했어요. 모두 ${next.length}개`
          : `태그 ${added.length}개를 추가했어요. 모두 ${next.length}개`,
      );
    }
    return { added: added.length, failed };
  }

  function remove(index: number) {
    const tag = tags[index];
    const next = tags.filter((_, position) => position !== index);
    onChange(next);
    setSelected(null);
    setNotice(null);
    setAnnouncement(`${tag} 태그를 지웠어요. 남은 태그 ${next.length}개`);
    focusInput();
  }

  // 넣지 못한 글자는 고칠 수 있도록 입력란에 그대로 둔다.
  function commit() {
    const { failed } = add([draft]);
    setDraft(failed > 0 ? draft : "");
  }

  // 쉼표를 치면 그 앞까지를 태그로 만들고 뒤의 글자는 계속 입력하게 둔다.
  function change(value: string) {
    setSelected(null);
    if (!separator.test(value)) {
      setDraft(value);
      setNotice(null);
      return;
    }
    const parts = value.split(separator);
    const last = parts.pop() ?? "";
    const { failed } = add(parts);
    setDraft(
      failed > 0 && parts.length === 1 && last === ""
        ? parts[0]
        : last.trimStart(),
    );
  }

  // 구분자가 든 글을 붙여넣으면 마지막 조각까지 모두 태그로 만든다.
  function paste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    if (!separator.test(text)) return;
    event.preventDefault();
    const input = event.currentTarget;
    const start = input.selectionStart ?? draft.length;
    const end = input.selectionEnd ?? draft.length;
    add((draft.slice(0, start) + text + draft.slice(end)).split(separator));
    setDraft("");
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글 조합 중에 누른 키는 조합 확정에 맡긴다.
    // Safari는 조합을 확정한 직후의 Enter도 keyCode 229로 보낸다.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter") {
      // 태그를 만들다 폼이 제출되지 않도록 Enter는 늘 여기서 처리한다.
      event.preventDefault();
      commit();
      return;
    }
    if (event.key === "Backspace" && draft === "" && tags.length > 0) {
      event.preventDefault();
      const last = tags.length - 1;
      if (selected === last) remove(last);
      else setSelected(last);
      return;
    }
    if (selected !== null) setSelected(null);
  }

  function pick(suggestion: string, index: number) {
    if (add([suggestion]).added === 0) return;
    // 누른 추천은 목록에서 빠지므로 다음 추천이나 입력란으로 포커스를 옮긴다.
    requestAnimationFrame(() => {
      const buttons = suggestList.current?.querySelectorAll("button");
      const target = buttons?.[index] ?? buttons?.[index - 1];
      if (target) target.focus();
      else focusInput();
    });
  }

  // 메시지는 한 줄만 보여 준다. 바로 고칠 수 있는 경고가 앞선다.
  const message =
    draftLength > maxLength
      ? {
          tone: "warning",
          text: `키워드는 ${maxLength}자까지 쓸 수 있어요. 지금 ${draftLength}자예요.`,
          Icon: AlertTriangle,
        }
      : notice
        ? { tone: "warning", text: notice, Icon: AlertTriangle }
        : error
          ? { tone: "error", text: error, Icon: CircleX }
          : selectedTag
            ? {
                tone: "status",
                text: `한 번 더 누르면 ${selectedTag} 태그를 지워요.`,
                Icon: null,
              }
            : full
              ? {
                  tone: "status",
                  text: `키워드 ${max}개를 모두 넣었어요. 더 넣으려면 하나를 지워 주세요.`,
                  Icon: null,
                }
              : { tone: "hint", text: hint ?? "", Icon: null };
  const Icon = message.Icon;

  return (
    <div className="tag-field" data-invalid={error ? true : undefined}>
      <div className="tag-head">
        <label htmlFor={id}>{label}</label>
        <span className="tag-count" data-full={full || undefined} aria-hidden>
          {tags.length}/{max}
        </span>
      </div>
      <div className="tag-box">
        {tags.length > 0 && (
          <ul className="tag-list" aria-label={`${label} 목록`}>
            {tags.map((tag, index) => (
              <li
                key={tag}
                className="tag-chip"
                data-selected={index === selected || undefined}
                data-flash={flash?.key === keyOf(tag) || undefined}
              >
                <span>{tag}</span>
                <button
                  type="button"
                  aria-label={`${tag} 태그 삭제`}
                  onClick={() => remove(index)}
                >
                  <X size={14} strokeWidth={2.4} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={ref}
          id={id}
          type="text"
          value={draft}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="enter"
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-message`}
          onChange={(event) => change(event.target.value)}
          onKeyDown={keyDown}
          onPaste={paste}
          onBlur={() => setSelected(null)}
        />
      </div>
      <p
        id={`${id}-message`}
        className="tag-message"
        data-tone={message.tone}
        aria-live="polite"
      >
        {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
        {message.text}
      </p>
      <p className="tag-announce" aria-live="polite">
        {announcement}
      </p>
      {remaining.length > 0 && (
        <div className="tag-suggest">
          <p id={`${id}-suggest`}>추천 키워드</p>
          <ul ref={suggestList} aria-labelledby={`${id}-suggest`}>
            {remaining.map((item, index) => (
              <li key={item}>
                <button
                  type="button"
                  aria-label={`${item} 추가`}
                  onClick={() => pick(item, index)}
                >
                  <Plus size={14} strokeWidth={2.4} aria-hidden />
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
