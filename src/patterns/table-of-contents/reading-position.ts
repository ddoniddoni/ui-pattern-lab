// 스크롤 영역 위쪽에서 이 비율만큼 내려온 곳을 기준선으로 본다.
export const readingLine = 0.25;

// 기준선 위쪽만 남기도록 관찰 영역의 아래쪽을 줄인다.
export const observerMargin = `0px 0px -${(1 - readingLine) * 100}% 0px`;

// 제목을 누르면 영역 맨 위에서 이만큼 띄워 둔다.
const headingGap = 12;

// 문서 끝을 판단할 때 소수점 픽셀 차이를 허용한다.
const endTolerance = 2;

export function findHeadings(root: HTMLElement, ids: readonly string[]) {
  const wanted = new Set(ids);
  return Array.from(root.querySelectorAll<HTMLElement>("[id]")).filter(
    (element) => wanted.has(element.id),
  );
}

export function isAtEnd(root: HTMLElement) {
  return root.scrollHeight - root.scrollTop - root.clientHeight <= endTolerance;
}

export function readRatio(root: HTMLElement) {
  const scrollable = root.scrollHeight - root.clientHeight;
  if (scrollable <= 0 || isAtEnd(root)) return 1;
  return Math.min(1, Math.max(0, root.scrollTop / scrollable));
}

// 기준선을 지난 마지막 제목을 고른다. 문서 끝에서는 마지막 제목을 고른다.
export function pickCurrent(
  root: HTMLElement,
  headings: readonly HTMLElement[],
): string | undefined {
  const last = headings.at(-1);
  if (!last) return undefined;
  if (isAtEnd(root)) return last.id;
  const line =
    root.getBoundingClientRect().top +
    root.clientTop +
    root.clientHeight * readingLine;
  const passed = headings.filter(
    (heading) => heading.getBoundingClientRect().top <= line,
  );
  return (passed.at(-1) ?? headings[0]).id;
}

export function scrollTopFor(root: HTMLElement, target: HTMLElement) {
  const offset =
    target.getBoundingClientRect().top -
    root.getBoundingClientRect().top -
    root.clientTop;
  return Math.max(0, root.scrollTop + offset - headingGap);
}

export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export type TocSection = {
  id: string;
  title: string;
  // 1은 절, 2는 바로 앞 절에 딸린 하위 절
  level: 1 | 2;
};

export type TocGroup = { section: TocSection; subsections: TocSection[] };

// 하위 절은 바로 앞의 절 아래에 묶어 목록을 두 단계로 만든다.
export function groupSections(sections: readonly TocSection[]) {
  const groups: TocGroup[] = [];
  for (const section of sections) {
    const parent = groups.at(-1);
    if (section.level === 2 && parent) parent.subsections.push(section);
    else groups.push({ section, subsections: [] });
  }
  return groups;
}

// 제목은 탭 순서에 넣지 않고 이동한 뒤 포커스만 받게 한다.
export function focusHeading(heading: HTMLElement) {
  if (!heading.hasAttribute("tabindex")) {
    heading.setAttribute("tabindex", "-1");
  }
  heading.focus({ preventScroll: true });
}
