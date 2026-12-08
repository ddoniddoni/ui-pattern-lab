// 글자 범위(Range)의 상자로 줄을 나눠 몇 번째 줄에서 자를지와
// 잘린 줄까지의 글이 무엇인지 계산한다.

export type LineMeasure = {
  // 글 전체 높이(px)
  full: number;
  // 접었을 때 보여 줄 높이(px). lines번째 줄과 다음 줄의 경계다.
  clip: number;
  overflow: boolean;
  // 접었을 때 보이는 줄까지의 글. 화면 읽기 도구는 이 글을 대신 읽는다.
  excerpt: string;
};

type Line = { top: number; bottom: number };

function textNodes(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let node = walker.nextNode();
  while (node) {
    if (node instanceof Text && node.data.trim()) nodes.push(node);
    node = walker.nextNode();
  }
  return nodes;
}

// 글자 상자를 앞에서부터 훑으며 세로로 겹치는 상자를 한 줄로 묶는다.
// 앞 줄의 아래쪽보다 아래에서 시작하면 새 줄이다.
function lineBoxes(nodes: readonly Text[], range: Range, origin: number) {
  const lines: Line[] = [];
  for (const node of nodes) {
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.height === 0) continue;
      const top = rect.top - origin;
      const bottom = rect.bottom - origin;
      const last = lines.at(-1);
      if (last && top < last.bottom - 1) {
        last.bottom = Math.max(last.bottom, bottom);
      } else {
        lines.push({ top, bottom });
      }
    }
  }
  return lines;
}

// 글 조각에서 clip 위쪽 줄에 놓인 글자 수. 글자는 위에서 아래로 차례로
// 놓이므로 이분 탐색으로 찾는다.
function fittingLength(node: Text, range: Range, origin: number, clip: number) {
  let low = 0;
  let high = node.length;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    range.setStart(node, middle - 1);
    range.setEnd(node, middle);
    const top = range.getBoundingClientRect().top - origin;
    if (top < clip) low = middle;
    else high = middle - 1;
  }
  return low;
}

function visibleText(
  nodes: readonly Text[],
  range: Range,
  origin: number,
  clip: number,
) {
  let text = "";
  for (const node of nodes) {
    const length = fittingLength(node, range, origin, clip);
    text += node.data.slice(0, length);
    if (length < node.length) break;
  }
  return text.replace(/\s+/g, " ").trim();
}

export function measureLines(text: HTMLElement, lines: number): LineMeasure {
  const bounds = text.getBoundingClientRect();
  const full = Math.ceil(bounds.height);
  const nodes = textNodes(text);
  const range = document.createRange();
  const found = lineBoxes(nodes, range, bounds.top);
  if (found.length <= lines) {
    return { full, clip: full, overflow: false, excerpt: "" };
  }
  // 글자 상자는 줄 높이의 위아래 여백을 뺀 크기이므로 두 줄 사이의
  // 가운데, 곧 줄 상자의 경계에서 자른다. 문단 사이에 여백이 있어도
  // 마지막 줄이 반쯤 걸치지 않는다.
  const clip = Math.round((found[lines - 1].bottom + found[lines].top) / 2);
  const excerpt = visibleText(nodes, range, bounds.top, clip);
  return { full, clip, overflow: true, excerpt: `${excerpt}…` };
}

// 가장 가까운 세로 스크롤 영역의 위쪽 경계. 없으면 화면 맨 위(0)다.
export function scrollPortTop(element: HTMLElement) {
  let parent = element.parentElement;
  while (parent && parent !== document.body) {
    const { overflowY } = getComputedStyle(parent);
    const scrolls = overflowY === "auto" || overflowY === "scroll";
    if (scrolls && parent.scrollHeight > parent.clientHeight) {
      return parent.getBoundingClientRect().top + parent.clientTop;
    }
    parent = parent.parentElement;
  }
  return 0;
}

export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}
