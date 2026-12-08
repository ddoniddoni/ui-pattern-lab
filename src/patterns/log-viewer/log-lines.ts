export type LogLevel = "info" | "warn" | "error";

export type LogEntry = {
  // 줄마다 바뀌지 않는 값. 목록 key와 스크롤 위치 보정에 쓴다.
  id: string;
  // 화면에 보이는 시각. 예: 09:30:12
  time: string;
  level: LogLevel;
  message: string;
};

export type ScrollAnchor = { id: string; offset: number };

export const logLevels: readonly LogLevel[] = ["info", "warn", "error"];

export const levelNames: Record<LogLevel, string> = {
  info: "정보",
  warn: "경고",
  error: "오류",
};

// 맨 아래에서 이만큼 안쪽이면 맨 아래로 본다. 줄 하나의 높이보다 작아야 한다.
const bottomGap = 8;
const pageSize = 10;

// 검색은 대소문자를 가리지 않는다. 한글과 영문은 소문자로 바꿔도 길이가 같다.
function normalize(text: string) {
  return text.toLocaleLowerCase("ko-KR");
}

export function entryMatcher(levels: readonly LogLevel[], query: string) {
  const shown = new Set(levels);
  const needle = normalize(query.trim());
  return (entry: LogEntry) =>
    shown.has(entry.level) &&
    (!needle || normalize(entry.message).includes(needle));
}

export type TextPart = { key: string; text: string; hit: boolean };

// 검색어와 일치하는 부분을 나눠 강조할 수 있게 한다. key는 글자 위치다.
export function splitByQuery(text: string, query: string): TextPart[] {
  const needle = normalize(query.trim());
  if (!needle) return [{ key: "t0", text, hit: false }];
  const haystack = normalize(text);
  const parts: TextPart[] = [];
  let from = 0;
  let at = haystack.indexOf(needle);
  while (at !== -1) {
    if (at > from) {
      parts.push({ key: `t${from}`, text: text.slice(from, at), hit: false });
    }
    const end = at + needle.length;
    parts.push({ key: `m${at}`, text: text.slice(at, end), hit: true });
    from = end;
    at = haystack.indexOf(needle, from);
  }
  if (from < text.length) {
    parts.push({ key: `t${from}`, text: text.slice(from), hit: false });
  }
  return parts;
}

// 멈춘 뒤에 들어와 조건에 맞는 줄 수. 멈춘 자리의 줄이 이미 지워졌다면
// 남은 줄이 모두 그 뒤에 들어온 줄이다.
export function countNewer(
  kept: readonly LogEntry[],
  pausedAfter: string | null,
  matches: (entry: LogEntry) => boolean,
) {
  if (pausedAfter === null) return 0;
  const start = kept.findIndex((entry) => entry.id === pausedAfter) + 1;
  let count = 0;
  for (let index = start; index < kept.length; index += 1) {
    if (matches(kept[index])) count += 1;
  }
  return count;
}

export function copyText(entry: LogEntry) {
  return `${entry.time} [${levelNames[entry.level]}] ${entry.message}`;
}

export function isAtBottom(root: HTMLElement) {
  return root.scrollHeight - root.scrollTop - root.clientHeight <= bottomGap;
}

function lineElements(root: HTMLElement) {
  return root.querySelectorAll<HTMLElement>("[data-log-id]");
}

// 스크롤 영역 위쪽에 걸친 첫 줄과 그 줄이 위쪽에서 떨어진 거리를 찾는다.
// 줄은 위에서 아래로 놓여 있으므로 이분 탐색한다.
export function findAnchor(root: HTMLElement): ScrollAnchor | null {
  const lines = lineElements(root);
  const top = root.scrollTop;
  let low = 0;
  let high = lines.length - 1;
  let found: HTMLElement | null = null;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const line = lines[middle];
    if (line.offsetTop + line.offsetHeight > top) {
      found = line;
      high = middle - 1;
    } else {
      low = middle + 1;
    }
  }
  const id = found?.dataset.logId;
  if (!found || !id) return null;
  return { id, offset: found.offsetTop - top };
}

// 앞 줄이 지워지거나 걸러진 뒤에도 기준 줄이 같은 높이에 남는 스크롤 위치.
// 기준 줄이 사라졌으면 null을 돌려준다.
export function anchoredTop(root: HTMLElement, anchor: ScrollAnchor) {
  const line = root.querySelector<HTMLElement>(
    `[data-log-id="${CSS.escape(anchor.id)}"]`,
  );
  return line ? line.offsetTop - anchor.offset : null;
}

// 방향키와 Page 키, Home과 End로 옮겨 갈 줄. up은 위로 움직였는지 알려 준다.
export function stepLine(line: HTMLElement, key: string) {
  const lines = Array.from(line.parentElement?.children ?? []);
  const at = lines.indexOf(line);
  const last = lines.length - 1;
  const target = targetIndex(key, at, last);
  if (at === -1 || target === null) return null;
  const index = Math.min(last, Math.max(0, target));
  const element = lines[index];
  if (!(element instanceof HTMLElement)) return null;
  return { line: element, up: index < at };
}

function targetIndex(key: string, at: number, last: number) {
  switch (key) {
    case "ArrowUp":
      return at - 1;
    case "ArrowDown":
      return at + 1;
    case "PageUp":
      return at - pageSize;
    case "PageDown":
      return at + pageSize;
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}

export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant"
    : "smooth";
}
