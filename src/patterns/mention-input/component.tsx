"use client";

import { AlertTriangle, AtSign, CircleCheck, CircleX } from "lucide-react";
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type Ref,
} from "react";
import {
  caretPoint,
  findTrigger,
  lengthOf,
  matchPeople,
  mentionAt,
  type CaretPoint,
  type MentionPerson,
} from "./mention";
import "./mention-input.css";

export type { MentionPerson } from "./mention";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  people: readonly MentionPerson[];
  maxLength: number;
  hint?: string;
  error?: string;
  placeholder?: string;
  rows?: number;
  ref?: Ref<HTMLTextAreaElement>;
};

type Tone = "warning" | "error" | "status" | "success" | "hint";

type Message = { tone: Tone; text: string; announce: boolean };

type MessageInput = {
  length: number;
  maxLength: number;
  error?: string;
  suggestion?: string;
  notice?: string;
  hint?: string;
};

const optionHeight = 48;
const listHeight = 5 * optionHeight + 8;
const popupSize = { width: 260, height: listHeight };
const icons = {
  warning: AlertTriangle,
  error: CircleX,
  status: AtSign,
  success: CircleCheck,
  hint: null,
};

// 메시지는 한 줄만 보여 준다. 바로 고칠 경고, 오류, 목록 상태, 넣은 결과,
// 안내 순이다. 남은 글자 수처럼 매번 바뀌는 안내는 화면 읽기 도구에 알리지 않는다.
function messageOf({
  length,
  maxLength,
  error,
  suggestion,
  notice,
  hint,
}: MessageInput): Message {
  const left = maxLength - length;
  if (left < 0) {
    return {
      tone: "warning",
      text: `${maxLength}자를 ${-left}자 넘었어요. 조금 줄여 주세요.`,
      announce: true,
    };
  }
  if (error) return { tone: "error", text: error, announce: true };
  if (suggestion) return { tone: "status", text: suggestion, announce: true };
  if (notice) {
    return {
      tone: "success",
      text: `${notice} ${left}자 남았어요.`,
      announce: true,
    };
  }
  if (length === 0 && hint) {
    return { tone: "hint", text: hint, announce: false };
  }
  return { tone: "hint", text: `${left}자 남았어요.`, announce: false };
}

function suggestionOf(listening: boolean, count: number) {
  if (!listening) return undefined;
  return count > 0
    ? `담당자 ${count}명. 방향키로 고르고 Enter나 Tab으로 넣어요.`
    : "맞는 담당자가 없어요. 이름이나 초성을 확인해 주세요.";
}

export function MentionInput({
  label,
  value,
  onChange,
  people,
  maxLength,
  hint,
  error,
  placeholder,
  rows = 4,
  ref,
}: Props) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  // 값을 바꾼 뒤 커서를 둘 위치. 새 값이 그려진 다음에 옮긴다.
  const pendingCaret = useRef<number | null>(null);
  const [caret, setCaret] = useState<number | null>(null);
  const [point, setPoint] = useState<CaretPoint>({
    left: 0,
    top: 0,
    height: 26,
    width: popupSize.width,
    side: "bottom",
    maxHeight: listHeight,
  });
  // Escape로 닫은 @의 위치. 글자를 더 치면 다시 연다.
  const [dismissed, setDismissed] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState<string>();
  useImperativeHandle(ref, () => field.current as HTMLTextAreaElement, []);

  const names = useMemo(
    () => new Set(people.map((person) => person.name)),
    [people],
  );
  const trigger = caret === null ? null : findTrigger(value, caret);
  const matches = trigger ? matchPeople(people, trigger.query) : [];
  const listening = trigger !== null && trigger.start !== dismissed;
  const open = listening && matches.length > 0;
  const current = Math.max(0, Math.min(active, matches.length - 1));
  const query = trigger?.query;
  const message = messageOf({
    length: lengthOf(value),
    maxLength,
    error,
    suggestion: suggestionOf(listening, matches.length),
    notice,
    hint,
  });
  const Icon = icons[message.tone];

  useLayoutEffect(() => {
    const next = pendingCaret.current;
    const node = field.current;
    if (next === null || !node) return;
    pendingCaret.current = null;
    node.setSelectionRange(next, next);
  }, [value]);

  useLayoutEffect(() => {
    const panel = popup.current;
    if (!open || !panel) return;
    const option = panel.querySelector(`[data-index="${current}"]`);
    if (!option) return;
    // scrollIntoView는 페이지까지 움직이므로 목록 안에서만 스크롤한다.
    const box = option.getBoundingClientRect();
    const view = panel.getBoundingClientRect();
    if (box.bottom > view.bottom) {
      panel.scrollBy({ top: box.bottom - view.bottom });
    } else if (box.top < view.top) {
      panel.scrollBy({ top: box.top - view.top });
    }
    // 검색어가 바뀌어 목록이 줄어도 고른 항목이 보이게 다시 맞춘다.
  }, [open, current, query]);

  // 커서 위치를 기억하고, @검색어가 있으면 그 @ 아래에 목록 자리를 잡는다.
  function track(target: HTMLTextAreaElement) {
    const { selectionStart, selectionEnd } = target;
    if (selectionStart !== selectionEnd) {
      setCaret(null);
      return;
    }
    setCaret(selectionStart);
    const found = findTrigger(target.value, selectionStart);
    if (found) setPoint(caretPoint(target, found.start, popupSize));
  }

  function change(event: ChangeEvent<HTMLTextAreaElement>) {
    setDismissed(null);
    setActive(0);
    setNotice(undefined);
    onChange(event.target.value);
    track(event.target);
  }

  function replaceRange(start: number, end: number, text: string) {
    const nextCaret = start + text.length;
    pendingCaret.current = nextCaret;
    setCaret(nextCaret);
    setActive(0);
    onChange(value.slice(0, start) + text + value.slice(end));
  }

  function choose(person: MentionPerson | undefined) {
    if (!person || !trigger || caret === null) return;
    // 뒤에 공백이 이미 있으면 겹치지 않도록 그 공백을 대신한다.
    const end = /^\s/.test(value.slice(caret)) ? caret + 1 : caret;
    replaceRange(trigger.start, end, `@${person.name} `);
    setNotice(`${person.name}님을 넣었어요.`);
  }

  function removeMention(event: KeyboardEvent<HTMLTextAreaElement>) {
    const { selectionStart, selectionEnd } = event.currentTarget;
    if (selectionStart !== selectionEnd) return;
    const mention = mentionAt(value, selectionStart, names);
    if (!mention) return;
    event.preventDefault();
    replaceRange(mention.start, mention.end, "");
    setNotice(`${mention.name}님 멘션을 지웠어요.`);
  }

  function move(step: number) {
    const count = matches.length;
    setActive((index) => (Math.min(index, count - 1) + step + count) % count);
  }

  // 목록이 열려 있을 때 맡은 키면 true를 돌려준다.
  function listKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    const { key } = event;
    if (key === "ArrowDown" || key === "ArrowUp") {
      move(key === "ArrowDown" ? 1 : -1);
      return true;
    }
    if (key === "Enter" || (key === "Tab" && !event.shiftKey)) {
      choose(matches[current]);
      return true;
    }
    if (key === "Escape") {
      // 목록만 닫고 글은 그대로 둔다. 바깥 대화상자까지 닫히지 않게 한다.
      event.stopPropagation();
      setDismissed(trigger?.start ?? null);
      return true;
    }
    return false;
  }

  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // 한글 조합 중에 누른 키는 조합 확정에 맡긴다.
    // Safari는 조합을 확정한 직후의 Enter도 keyCode 229로 보낸다.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (open && listKey(event)) {
      event.preventDefault();
      return;
    }
    if (event.key === "Backspace") removeMention(event);
  }

  return (
    <div
      className="mention-field"
      data-invalid={message.tone === "error" || undefined}
    >
      <label htmlFor={id}>{label}</label>
      <div className="mention-box">
        <textarea
          ref={field}
          id={id}
          value={value}
          rows={rows}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? `${id}-option-${current}` : undefined}
          aria-invalid={
            message.tone === "error" || message.tone === "warning" || undefined
          }
          aria-describedby={`${id}-message`}
          onChange={change}
          onKeyDown={keyDown}
          onSelect={(event) => track(event.currentTarget)}
          onFocus={(event) => track(event.currentTarget)}
          onScroll={(event) => {
            if (trigger) track(event.currentTarget);
          }}
          onBlur={() => setCaret(null)}
        />
        {/* 커서가 있는 줄에 놓는 기준점. 목록은 이 아래나 위에 붙는다. */}
        <div
          className="mention-anchor"
          style={
            {
              left: point.left,
              top: point.top,
              height: point.height,
              "--mention-popup-width": `${point.width}px`,
            } as CSSProperties
          }
        >
          <div
            ref={popup}
            className="mention-popup"
            data-side={point.side}
            style={{ maxHeight: point.maxHeight }}
            hidden={!open}
          >
            <ul
              id={`${id}-list`}
              role="listbox"
              aria-label={`${label} 담당자 제안`}
              // 목록을 눌러도 입력란의 포커스와 커서를 잃지 않게 한다.
              onMouseDown={(event) => event.preventDefault()}
            >
              {matches.map((person, index) => (
                <li
                  key={person.id}
                  id={`${id}-option-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={index === current}
                  // 이름과 맡은 일이 flex 항목이라 전체 문장을 이름으로 준다.
                  aria-label={`${person.name}, ${person.role}`}
                  onClick={() => choose(person)}
                >
                  <span className="mention-avatar" aria-hidden>
                    {person.name.slice(0, 1)}
                  </span>
                  <b>{person.name}</b>
                  <small>{person.role}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p
        id={`${id}-message`}
        className="mention-message"
        data-tone={message.tone}
      >
        {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
        <span>{message.text}</span>
      </p>
      <p className="mention-live" role="status">
        {message.announce ? message.text : ""}
      </p>
    </div>
  );
}
