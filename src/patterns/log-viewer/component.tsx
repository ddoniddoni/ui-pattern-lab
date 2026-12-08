"use client";

import { ArrowDown, ArrowDownToLine, Check, Copy, Search } from "lucide-react";
import {
  memo,
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import {
  anchoredTop,
  copyText,
  countNewer,
  entryMatcher,
  findAnchor,
  isAtBottom,
  levelNames,
  logLevels,
  scrollBehavior,
  splitByQuery,
  stepLine,
  type LogEntry,
  type LogLevel,
  type ScrollAnchor,
} from "./log-lines";
import "./log-viewer.css";

type Props = {
  label: string;
  entries: readonly LogEntry[];
  // 맨 아래를 따라 내려가는 중인지. 위로 스크롤하면 false로 바꿔 달라고 알린다.
  follow: boolean;
  onFollowChange: (follow: boolean) => void;
  levels: readonly LogLevel[];
  onLevelsChange: (levels: LogLevel[]) => void;
  query: string;
  onQueryChange: (query: string) => void;
  // 남길 줄 수. 넘치면 오래된 줄부터 그리지 않는다.
  limit?: number;
};

type Copied = { id: string; time: string; ok: boolean };

type LineProps = {
  entry: LogEntry;
  query: string;
  tabbable: boolean;
  copied: boolean;
  onCopy: (entry: LogEntry) => void;
};

// 새 줄이 들어올 때마다 500줄을 다시 그리지 않도록 바뀐 줄만 그린다.
const LogLine = memo(function LogLine({
  entry,
  query,
  tabbable,
  copied,
  onCopy,
}: LineProps) {
  const textId = useId();
  return (
    <li
      className="log-viewer-line"
      data-log-id={entry.id}
      data-level={entry.level}
    >
      <span id={textId} className="log-viewer-text">
        <time className="log-viewer-time">{entry.time}</time>
        <span className="log-viewer-level">{levelNames[entry.level]}</span>
        <span className="log-viewer-message">
          {splitByQuery(entry.message, query).map((part) =>
            part.hit ? (
              <mark key={part.key}>{part.text}</mark>
            ) : (
              <span key={part.key}>{part.text}</span>
            ),
          )}
        </span>
      </span>
      <button
        type="button"
        className="log-viewer-copy"
        tabIndex={tabbable ? 0 : -1}
        aria-label="줄 복사"
        aria-describedby={textId}
        data-copied={copied || undefined}
        onClick={() => onCopy(entry)}
      >
        {copied ? (
          <Check size={16} aria-hidden />
        ) : (
          <Copy size={16} aria-hidden />
        )}
      </button>
    </li>
  );
});

function summaryText(query: string, shown: number, kept: number) {
  if (query.trim()) return `검색어 일치 ${shown}줄`;
  return `보관 ${kept}줄 중 ${shown}줄 표시`;
}

function copyMessage(copied: Copied | null) {
  if (!copied) return "";
  if (copied.ok) return `${copied.time} 줄을 복사했어요.`;
  return "복사하지 못했어요. 줄을 직접 선택해 복사하세요.";
}

export function LogViewer({
  label,
  entries,
  follow,
  onFollowChange,
  levels,
  onLevelsChange,
  query,
  onQueryChange,
  limit = 500,
}: Props) {
  const summaryId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const followButton = useRef<HTMLButtonElement>(null);
  // 화면 위쪽에 걸친 줄. 앞 줄이 지워져도 이 줄이 같은 자리에 남게 한다.
  const anchor = useRef<ScrollAnchor | null>(null);
  const lastTop = useRef(0);
  const copyTimer = useRef<number | undefined>(undefined);
  const [pausedAfter, setPausedAfter] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [copied, setCopied] = useState<Copied | null>(null);

  const kept = entries.length > limit ? entries.slice(-limit) : entries;
  const matches = entryMatcher(levels, query);
  const visible = kept.filter(matches);
  const newCount = follow ? 0 : countNewer(kept, pausedAfter, matches);
  // 줄 안의 복사 버튼 중 하나만 Tab을 받는다.
  const tabbableId = visible.some((entry) => entry.id === activeId)
    ? activeId
    : (visible.at(-1)?.id ?? null);
  // 오류만 알림 영역에 넣는다. 가장 최근 오류가 바뀔 때 한 번 읽는다.
  const latestError = levels.includes("error")
    ? kept.findLast((entry) => entry.level === "error")
    : undefined;
  const linesKey = visible.map((entry) => entry.id).join(" ");

  function changeFollow(next: boolean) {
    if (next === follow) return;
    setPausedAfter(next ? null : (kept.at(-1)?.id ?? null));
    onFollowChange(next);
  }

  function jumpToBottom() {
    const root = scroller.current;
    changeFollow(true);
    root?.scrollTo({ top: root.scrollHeight, behavior: scrollBehavior() });
    followButton.current?.focus({ preventScroll: true });
  }

  function toggleFollow() {
    if (follow) changeFollow(false);
    else jumpToBottom();
  }

  function toggleLevel(level: LogLevel) {
    onLevelsChange(
      logLevels.filter((item) =>
        item === level ? !levels.includes(item) : levels.includes(item),
      ),
    );
  }

  // 사용자가 위로 올리면 멈추고, 아래로 내려 맨 아래에 닿으면 다시 따라간다.
  // 위치 보정과 따라가기 스크롤은 lastTop을 먼저 바꿔 두므로 여기서 움직임으로 보지 않는다.
  function handleScroll() {
    const root = scroller.current;
    if (!root) return;
    const top = root.scrollTop;
    const movedUp = top < lastTop.current - 1;
    const movedDown = top > lastTop.current + 1;
    lastTop.current = top;
    anchor.current = findAnchor(root);
    const atBottom = isAtBottom(root);
    if (follow && movedUp && !atBottom) changeFollow(false);
    if (!follow && movedDown && atBottom) changeFollow(true);
  }

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLElement)) return;
    const line = event.target.closest<HTMLElement>("[data-log-id]");
    const step = line && stepLine(line, event.key);
    if (!step) return;
    event.preventDefault();
    if (step.up) changeFollow(false);
    step.line.querySelector("button")?.focus();
  }

  function rememberActive(event: FocusEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLElement)) return;
    const line = event.target.closest<HTMLElement>("[data-log-id]");
    if (line?.dataset.logId) setActiveId(line.dataset.logId);
  }

  const copyLine = useCallback(async (entry: LogEntry) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(copyText(entry));
    } catch {
      ok = false;
    }
    setCopied({ id: entry.id, time: entry.time, ok });
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(null), 2000);
  }, []);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // 줄이 더해지거나 지워지거나 걸러진 직후, 그리기 전에 스크롤 위치를 맞춘다.
  const keepPlace = useEffectEvent(() => {
    const root = scroller.current;
    if (!root) return;
    if (follow) {
      root.scrollTo({ top: root.scrollHeight, behavior: "instant" });
    } else if (anchor.current) {
      const top = anchoredTop(root, anchor.current);
      if (top !== null && Math.abs(top - root.scrollTop) >= 1) {
        root.scrollTo({ top, behavior: "instant" });
      }
    }
    lastTop.current = root.scrollTop;
    anchor.current = findAnchor(root);
  });

  useLayoutEffect(() => {
    keepPlace();
  }, [linesKey]);

  return (
    <div className="log-viewer">
      <div className="log-viewer-tools">
        <div className="log-viewer-levels" role="group" aria-label="수준 필터">
          {logLevels.map((level) => (
            <button
              key={level}
              type="button"
              className="log-viewer-chip"
              data-level={level}
              aria-pressed={levels.includes(level)}
              onClick={() => toggleLevel(level)}
            >
              <span className="log-viewer-dot" aria-hidden />
              {levelNames[level]}
            </button>
          ))}
        </div>
        <label className="log-viewer-search">
          <Search size={17} aria-hidden />
          <span className="log-viewer-sr">로그 검색</span>
          <input
            type="search"
            value={query}
            placeholder="예: 용지 걸림"
            enterKeyHint="search"
            aria-describedby={summaryId}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </label>
        <button
          ref={followButton}
          type="button"
          className="log-viewer-follow"
          aria-pressed={follow}
          onClick={toggleFollow}
        >
          <ArrowDownToLine size={17} aria-hidden />
          따라가기
        </button>
      </div>
      <p id={summaryId} className="log-viewer-summary">
        {summaryText(query, visible.length, kept.length)}
      </p>
      <div className="log-viewer-frame">
        <div
          ref={scroller}
          className="log-viewer-scroll"
          role="log"
          aria-live="off"
          aria-label={label}
          onScroll={handleScroll}
          onKeyDown={moveFocus}
          onFocus={rememberActive}
        >
          {visible.length > 0 ? (
            <ol className="log-viewer-lines">
              {visible.map((entry) => (
                <LogLine
                  key={entry.id}
                  entry={entry}
                  query={query}
                  tabbable={entry.id === tabbableId}
                  copied={copied?.id === entry.id && copied.ok}
                  onCopy={copyLine}
                />
              ))}
            </ol>
          ) : (
            <p className="log-viewer-empty">
              조건에 맞는 줄이 없어요. 새 줄은 계속 받고 있어요.
            </p>
          )}
        </div>
        {!follow && (
          <button
            type="button"
            className="log-viewer-jump"
            onClick={jumpToBottom}
          >
            <ArrowDown size={17} aria-hidden />
            {newCount > 0 ? `새 줄 ${newCount}개, 맨 아래로` : "맨 아래로"}
          </button>
        )}
      </div>
      <p className="log-viewer-status" role="status">
        {copyMessage(copied)}
      </p>
      <p className="log-viewer-sr" role="alert">
        {latestError ? `오류 ${latestError.time}, ${latestError.message}` : ""}
      </p>
    </div>
  );
}
