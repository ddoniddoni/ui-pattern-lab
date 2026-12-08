"use client";

import { Search, X } from "lucide-react";
import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import "./command-palette.css";

export type Command = {
  id: string;
  label: string;
  group: string;
  keywords?: readonly string[];
  shortcut?: string;
  run: () => void;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: readonly Command[];
  recent?: readonly string[];
  placeholder?: string;
  label?: string;
};

type ShortcutEvent = Pick<
  globalThis.KeyboardEvent,
  "key" | "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey"
>;

const subscribe = () => () => {};

// 서버와 첫 렌더에서는 undefined를 돌려줘 두 단축키를 함께 보여 준다.
export function useIsMac() {
  return useSyncExternalStore(
    subscribe,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => undefined,
  );
}

export function shortcutLabel(mac: boolean | undefined) {
  if (mac === undefined) return "⌘K / Ctrl K";
  return mac ? "⌘K" : "Ctrl K";
}

// 한글 자판에서는 key가 ㅏ로 들어오므로 실제 키 위치인 code도 함께 본다.
export function isPaletteShortcut(
  event: ShortcutEvent,
  mac: boolean | undefined,
) {
  if (event.altKey || event.shiftKey) return false;
  if (event.key.toLowerCase() !== "k" && event.code !== "KeyK") return false;
  if (mac === undefined) return event.metaKey || event.ctrlKey;
  return mac
    ? event.metaKey && !event.ctrlKey
    : event.ctrlKey && !event.metaKey;
}

const initials = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";

function syllableOf(char: string) {
  const code = char.charCodeAt(0) - 0xac00;
  return code >= 0 && code <= 11171 ? code : undefined;
}

function sameChar(query: string, target: string, last: boolean) {
  if (query === target) return true;
  const syllable = syllableOf(target);
  if (syllable === undefined) return false;
  if (initials.includes(query)) {
    return initials[Math.floor(syllable / 588)] === query;
  }
  // 아직 조합 중인 마지막 글자는 받침이 없어도 맞춘다. 예: 이 → 인
  const typed = syllableOf(query);
  return (
    last &&
    typed !== undefined &&
    typed % 28 === 0 &&
    typed === syllable - (syllable % 28)
  );
}

const isSpace = (char: string) => /\s/.test(char);

function matchFrom(
  chars: readonly string[],
  query: readonly string[],
  start: number,
  contiguous: boolean,
) {
  const indices: number[] = [];
  for (let i = start; i < chars.length && indices.length < query.length; i++) {
    if (isSpace(chars[i])) continue;
    const q = indices.length;
    if (sameChar(query[q], chars[i], q === query.length - 1)) indices.push(i);
    else if (contiguous) return undefined;
  }
  return indices.length === query.length ? indices : undefined;
}

type Match = { tier: number; score: number; indices: number[] };

function letters(text: string) {
  return Array.from(text.normalize("NFC"), (char) => char.toLocaleLowerCase());
}

function matchText(text: string, query: readonly string[]) {
  const chars = letters(text);
  const starts = chars.flatMap((char, i) =>
    !isSpace(char) && (i === 0 || isSpace(chars[i - 1])) ? [i] : [],
  );
  // 라벨 맨 앞, 다른 낱말 앞, 흩어진 글자 순으로 점수를 매긴다.
  for (const start of starts) {
    const indices = matchFrom(chars, query, start, true);
    if (indices) return { tier: start === 0 ? 0 : 1, score: start, indices };
  }
  const indices = matchFrom(chars, query, 0, false);
  if (!indices) return undefined;
  // 첫 글자가 앞에 있고 글자끼리 가까울수록 위로 올린다.
  const first = indices[0];
  const score = first * 2 + (indices[indices.length - 1] - first);
  return { tier: 2, score, indices };
}

export function matchCommand(
  command: Pick<Command, "label" | "keywords">,
  query: string,
): Match | undefined {
  const typed = letters(query).filter((char) => !isSpace(char));
  if (!typed.length) return { tier: 0, score: 0, indices: [] };
  const byLabel = matchText(command.label, typed);
  if (byLabel) return byLabel;
  const keyword = command.keywords?.findIndex((word) =>
    matchText(word, typed),
  );
  if (keyword === undefined || keyword < 0) return undefined;
  return { tier: 3, score: keyword, indices: [] };
}

function Highlight({ text, indices }: { text: string; indices: number[] }) {
  const hits = new Set(indices);
  const chars = Array.from(text.normalize("NFC"));
  // 이어서 맞은 글자는 한 덩어리로 묶어 굵게 보여 준다.
  const parts: { text: string; hit: boolean }[] = [];
  for (let i = 0; i < chars.length; i++) {
    const hit = hits.has(i);
    const last = parts.at(-1);
    if (last && last.hit === hit) last.text += chars[i];
    else parts.push({ text: chars[i], hit });
  }
  return parts.map((part, i) =>
    part.hit ? (
      <b key={i}>{part.text}</b>
    ) : (
      <Fragment key={i}>{part.text}</Fragment>
    ),
  );
}

type Item = { key: string; command: Command; indices: number[] };
type Section = { title: string; items: Item[]; showGroup: boolean };

function sectionsFor(
  commands: readonly Command[],
  recent: readonly string[],
  query: string,
): Section[] {
  if (query.trim()) {
    const items = commands
      .flatMap((command, order) => {
        const match = matchCommand(command, query);
        return match ? [{ command, order, match }] : [];
      })
      .sort(
        (a, b) =>
          a.match.tier - b.match.tier ||
          a.match.score - b.match.score ||
          a.order - b.order,
      )
      .map(({ command, match }) => ({
        key: "result-" + command.id,
        command,
        indices: match.indices,
      }));
    return items.length
      ? [{ title: "검색 결과", items, showGroup: true }]
      : [];
  }
  const sections: Section[] = [];
  const latest = recent
    .map((id) => commands.find((command) => command.id === id))
    .filter((command) => command !== undefined)
    .slice(0, 3);
  if (latest.length) {
    sections.push({
      title: "최근 실행",
      showGroup: true,
      items: latest.map((command) => ({
        key: "recent-" + command.id,
        command,
        indices: [],
      })),
    });
  }
  for (const command of commands) {
    let section = sections.find(
      (entry) => !entry.showGroup && entry.title === command.group,
    );
    if (!section) {
      section = { title: command.group, items: [], showGroup: false };
      sections.push(section);
    }
    section.items.push({ key: "all-" + command.id, command, indices: [] });
  }
  return sections;
}

function Palette({
  onOpenChange,
  commands,
  recent = [],
  placeholder = "명령 이름이나 초성을 입력하세요",
  label = "명령 찾기",
}: Omit<Props, "open">) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const sections = sectionsFor(commands, recent, query);
  const items = sections.flatMap((section) => section.items);
  const offsets = sections.map((_, group) =>
    sections
      .slice(0, group)
      .reduce((total, section) => total + section.items.length, 0),
  );
  const active = Math.min(cursor, items.length - 1);
  const searching = query.trim() !== "";
  const count = searching
    ? items.length
      ? `결과 ${items.length}개`
      : "찾는 명령이 없어요"
    : `전체 명령 ${commands.length}개`;

  // 열 때 포커스를 검색어로 옮기고, 닫을 때 포커스가 창 안에 남아 있으면 연 곳으로 돌려준다.
  useEffect(() => {
    const element = panel.current;
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    input.current?.focus();
    return () => {
      const now = document.activeElement;
      const lost = !now || now === document.body || element?.contains(now);
      if (lost && opener?.isConnected) opener.focus();
    };
  }, []);

  useLayoutEffect(() => {
    const box = list.current;
    const option = box?.querySelector('[aria-selected="true"]');
    if (!box) return;
    if (!option || active <= 0) {
      box.scrollTop = 0;
      return;
    }
    // scrollIntoView는 상세 페이지까지 함께 스크롤하므로 목록 안에서만 맞춘다.
    const target = option.getBoundingClientRect();
    const view = box.getBoundingClientRect();
    if (target.bottom > view.bottom)
      box.scrollTop += target.bottom - view.bottom;
    else if (target.top < view.top) box.scrollTop += target.top - view.top;
  }, [active, query]);

  function close() {
    onOpenChange(false);
  }

  // 먼저 닫고 실행해서 명령이 다른 곳으로 포커스를 옮길 수 있게 한다.
  function execute(item: Item | undefined) {
    if (!item) return;
    close();
    item.command.run();
  }

  function moveCursor(step: number) {
    if (!items.length) return;
    setCursor((active + step + items.length) % items.length);
  }

  function keepTabInside(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const first = input.current;
    const last = closeButton.current;
    const edge = event.shiftKey ? first : last;
    if (event.target === edge || event.target === panel.current) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveCursor(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      execute(items[active]);
    }
  }

  return (
    <div className="command-layer">
      <div
        className="command-scrim"
        aria-hidden
        onMouseDown={(event) => event.preventDefault()}
        onClick={close}
      />
      {/* 창의 빈 곳을 눌러도 포커스가 창 안에 남도록 창도 포커스를 받는다. */}
      <div
        ref={panel}
        className="command-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={id + "-title"}
        tabIndex={-1}
        onKeyDown={keepTabInside}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (next instanceof Node && !event.currentTarget.contains(next))
            close();
        }}
      >
        <h2 id={id + "-title"} className="command-hidden">
          {label}
        </h2>
        <div className="command-search">
          <Search size={18} aria-hidden />
          <input
            ref={input}
            type="text"
            role="combobox"
            value={query}
            placeholder={placeholder}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-labelledby={id + "-title"}
            aria-expanded="true"
            aria-controls={id + "-list"}
            aria-autocomplete="list"
            aria-activedescendant={
              active >= 0 ? `${id}-option-${active}` : undefined
            }
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            onKeyDown={navigate}
          />
          <button
            ref={closeButton}
            type="button"
            className="command-close"
            aria-label="닫기"
            onClick={close}
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        <div
          ref={list}
          id={id + "-list"}
          className="command-list"
          role="listbox"
          aria-label="명령 목록"
          onMouseDown={(event) => event.preventDefault()}
        >
          {sections.map((section, group) => (
            <div
              key={section.title + section.showGroup}
              role="group"
              aria-labelledby={`${id}-group-${group}`}
              className="command-group"
            >
              <p
                id={`${id}-group-${group}`}
                className="command-group-title"
                role="presentation"
              >
                {section.title}
              </p>
              {section.items.map((item, order) => {
                const position = offsets[group] + order;
                const { command } = item;
                return (
                  <div
                    key={item.key}
                    id={`${id}-option-${position}`}
                    className="command-option"
                    role="option"
                    aria-selected={position === active}
                    aria-label={command.label}
                    onPointerMove={() => {
                      if (position !== active) setCursor(position);
                    }}
                    onClick={() => execute(item)}
                  >
                    <span className="command-label">
                      <Highlight text={command.label} indices={item.indices} />
                    </span>
                    {section.showGroup && (
                      <span className="command-group-name">
                        {command.group}
                      </span>
                    )}
                    {command.shortcut && <kbd>{command.shortcut}</kbd>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {searching && !items.length && (
          <div className="command-empty">
            <p>찾는 명령이 없어요</p>
            <small>다른 낱말이나 초성으로 찾아보세요.</small>
          </div>
        )}
        <div className="command-foot">
          <p className="command-count" role="status">
            {count}
          </p>
          <p className="command-keys" aria-hidden>
            <kbd>↑</kbd>
            <kbd>↓</kbd> 이동 <kbd>Enter</kbd> 실행 <kbd>Esc</kbd> 닫기
          </p>
        </div>
      </div>
    </div>
  );
}

export function CommandPalette({ open, ...props }: Props) {
  // 닫혀 있을 때는 그리지 않아 열 때마다 검색어와 선택 위치가 처음으로 돌아간다.
  return open ? <Palette {...props} /> : null;
}
