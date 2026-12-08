export type MentionPerson = { id: string; name: string; role: string };

export type MentionTrigger = { start: number; query: string };

export type MentionRange = { start: number; end: number; name: string };

export type MentionPart = { start: number; text: string; mention: boolean };

export type CaretPoint = {
  left: number;
  top: number;
  height: number;
  width: number;
  side: "top" | "bottom";
  maxHeight: number;
};

const initials = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const maxQuery = 12;
const queryPattern = /^[\p{L}\p{N}_]*$/u;
const namePattern = /[\p{L}\p{N}_]+/uy;

export function lengthOf(text: string) {
  return Array.from(text).length;
}

function isAt(char: string | undefined) {
  return char === "@" || char === "＠";
}

// 낱말 처음의 @만 멘션으로 본다. 앞에 글자가 붙은 @는 이메일 주소의 일부다.
function startsWord(text: string, index: number) {
  return index === 0 || /[\s([{"'“‘]/.test(text[index - 1]);
}

// 커서 바로 앞에서 아직 끝나지 않은 @검색어를 찾는다.
export function findTrigger(
  text: string,
  caret: number,
): MentionTrigger | null {
  const before = text.slice(Math.max(0, caret - maxQuery - 1), caret);
  const at = Math.max(before.lastIndexOf("@"), before.lastIndexOf("＠"));
  if (at < 0) return null;
  const query = before.slice(at + 1);
  const start = caret - before.length + at;
  if (!queryPattern.test(query) || !startsWord(text, start)) return null;
  return { start, query };
}

function syllableOf(char: string | undefined) {
  if (!char) return undefined;
  const code = char.charCodeAt(0) - 0xac00;
  return code >= 0 && code <= 11171 ? code : undefined;
}

// 초성만 쳤거나 마지막 글자의 받침을 아직 넣지 않았어도 같은 글자로 본다.
// 예: ㄱ과 기는 모두 김에 맞는다.
function sameChar(typed: string, target: string | undefined, last: boolean) {
  if (typed === target) return true;
  const syllable = syllableOf(target);
  if (syllable === undefined) return false;
  if (initials.includes(typed)) {
    return initials[Math.floor(syllable / 588)] === typed;
  }
  const partial = syllableOf(typed);
  return (
    last &&
    partial !== undefined &&
    partial % 28 === 0 &&
    partial === syllable - (syllable % 28)
  );
}

function letters(text: string) {
  return Array.from(text.normalize("NFC").toLocaleLowerCase());
}

function startsWith(text: string, typed: readonly string[]) {
  const chars = letters(text);
  const last = typed.length - 1;
  return typed.every((char, index) =>
    sameChar(char, chars[index], index === last),
  );
}

// 이름 앞부분과 맞는 사람을 먼저, 맡은 일 앞부분과 맞는 사람을 그다음에 둔다.
export function matchPeople(
  people: readonly MentionPerson[],
  query: string,
): MentionPerson[] {
  const typed = letters(query);
  if (!typed.length) return [...people];
  const byName = people.filter((person) => startsWith(person.name, typed));
  const named = new Set(byName);
  const byRole = people.filter(
    (person) => !named.has(person) && startsWith(person.role, typed),
  );
  return [...byName, ...byRole];
}

function nameAfter(text: string, index: number) {
  namePattern.lastIndex = index;
  return namePattern.exec(text)?.[0];
}

// 글 안에서 @이름 꼴로 들어 있는 멘션의 위치를 모두 찾는다.
export function findMentions(text: string, names: ReadonlySet<string>) {
  const ranges: MentionRange[] = [];
  for (let index = 0; index < text.length; index++) {
    if (!isAt(text[index]) || !startsWord(text, index)) continue;
    const name = nameAfter(text, index + 1);
    if (!name || !names.has(name)) continue;
    const end = index + 1 + name.length;
    ranges.push({ start: index, end, name });
    index = end - 1;
  }
  return ranges;
}

// 커서가 멘션 안이나 바로 뒤에 있으면 그 멘션을 돌려준다.
export function mentionAt(
  text: string,
  caret: number,
  names: ReadonlySet<string>,
) {
  return findMentions(text, names).find(
    (range) => range.start < caret && caret <= range.end,
  );
}

// 멘션과 나머지 글을 나눠 멘션만 강조해 그릴 수 있게 한다.
export function splitMentions(text: string, names: ReadonlySet<string>) {
  const parts: MentionPart[] = [];
  let cursor = 0;
  for (const range of findMentions(text, names)) {
    if (range.start > cursor) {
      parts.push({
        start: cursor,
        text: text.slice(cursor, range.start),
        mention: false,
      });
    }
    parts.push({
      start: range.start,
      text: text.slice(range.start, range.end),
      mention: true,
    });
    cursor = range.end;
  }
  if (cursor < text.length) {
    parts.push({ start: cursor, text: text.slice(cursor), mention: false });
  }
  return parts;
}

const mirrored = [
  "box-sizing",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "font-variant",
  "letter-spacing",
  "word-spacing",
  "line-height",
  "text-transform",
  "text-indent",
  "tab-size",
  "word-break",
  "overflow-wrap",
];

function measure(field: HTMLTextAreaElement, index: number) {
  const style = getComputedStyle(field);
  const mirror = document.createElement("div");
  for (const name of mirrored) {
    mirror.style.setProperty(name, style.getPropertyValue(name));
  }
  const fixed = {
    position: "absolute",
    top: "0",
    left: "-9999px",
    visibility: "hidden",
    "white-space": "pre-wrap",
    "box-sizing": "border-box",
    border: "0",
    width: `${field.clientWidth}px`,
  };
  for (const [name, value] of Object.entries(fixed)) {
    mirror.style.setProperty(name, value);
  }
  mirror.textContent = field.value.slice(0, index);
  const marker = document.createElement("span");
  marker.textContent = "​";
  mirror.append(marker);
  document.body.append(mirror);
  const x = field.clientLeft + marker.offsetLeft;
  const y = field.clientTop + marker.offsetTop - field.scrollTop;
  mirror.remove();
  const fontSize = parseFloat(style.fontSize) || 16;
  const line = parseFloat(style.lineHeight) || fontSize * 1.5;
  return { x, y, line };
}

// 입력란과 글꼴, 안쪽 여백, 너비가 같은 숨은 상자에 글을 옮겨 적고
// index 위치에 둔 표시의 좌표를 잰다. 목록이 입력란 밖으로 나가지 않게
// 가로 위치를 줄이고, 아래 여백이 모자라면 줄 위쪽에 연다.
export function caretPoint(
  field: HTMLTextAreaElement,
  index: number,
  popup: { width: number; height: number },
): CaretPoint {
  const { x, y, line } = measure(field, index);
  const width = Math.min(popup.width, field.offsetWidth);
  const left = Math.max(0, Math.min(x, field.offsetWidth - width));
  const top = Math.max(0, Math.min(y, field.offsetHeight - line));
  const viewport = window.visualViewport;
  const start = viewport?.offsetTop ?? 0;
  const end = start + (viewport?.height ?? window.innerHeight);
  const lineTop = field.getBoundingClientRect().top + top;
  const gap = 12;
  const above = lineTop - start - gap;
  const below = end - lineTop - line - gap;
  const side = below < popup.height && above > below ? "top" : "bottom";
  const room = Math.floor(side === "top" ? above : below);
  return {
    left,
    top,
    height: line,
    width,
    side,
    maxHeight: Math.max(96, Math.min(popup.height, room)),
  };
}
