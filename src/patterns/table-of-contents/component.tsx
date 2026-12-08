"use client";

import { ChevronDown, ListTree } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  findHeadings,
  focusHeading,
  groupSections,
  observerMargin,
  pickCurrent,
  readRatio,
  scrollBehavior,
  scrollTopFor,
  type TocSection,
} from "./reading-position";
import "./table-of-contents.css";

type Props = {
  label: string;
  sections: readonly TocSection[];
  // 절 제목이 들어 있는 스크롤 영역. 읽는 위치는 이 영역을 기준으로 계산한다.
  scrollRoot: RefObject<HTMLElement | null>;
  onNavigate?: (id: string) => void;
  children: ReactNode;
};

// 주소의 해시가 목차의 절을 가리키면 그 id를 돌려준다.
function hashedSection(ids: string[]) {
  try {
    const id = decodeURIComponent(location.hash.slice(1));
    return ids.includes(id) ? id : null;
  } catch {
    return null;
  }
}

export function TableOfContents({
  label,
  sections,
  scrollRoot,
  onNavigate,
  children,
}: Props) {
  const listId = useId();
  const [measured, setMeasured] = useState<string>();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // 목차로 고른 절은 사용자가 직접 스크롤할 때까지 현재 절로 둔다.
  // 문서 끝에 가까운 절을 골라도 마지막 절로 바뀌지 않게 한다.
  const pinned = useRef<string | null>(null);
  const idKey = sections.map((section) => section.id).join(" ");
  const current: TocSection | undefined =
    sections.find((section) => section.id === measured) ?? sections[0];
  const toggleLabel = current ? `목차, 지금 읽는 절 ${current.title}` : "목차";
  const groups = groupSections(sections);

  useEffect(() => {
    const root = scrollRoot.current;
    if (!root) return;
    const ids = idKey.split(" ");
    const headings = findHeadings(root, ids);
    // 해시로 연 절도 목차로 고른 절처럼 직접 스크롤할 때까지 현재 절로 둔다.
    const hashed = hashedSection(ids);
    if (hashed) pinned.current = hashed;
    let frame = 0;
    const measure = () => {
      setMeasured(pinned.current ?? pickCurrent(root, headings));
      bar.current?.style.setProperty("--toc-read", String(readRatio(root)));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const release = () => {
      pinned.current = null;
    };
    // 제목이 기준선을 넘나들 때 다시 계산한다. 스크롤 이벤트는 읽은 비율과
    // 문서 끝, 한 번에 여러 절을 건너뛰는 빠른 스크롤을 맡는다.
    const observer = new IntersectionObserver(schedule, {
      root,
      rootMargin: observerMargin,
    });
    for (const heading of headings) observer.observe(heading);
    const passive = { passive: true };
    root.addEventListener("wheel", release, passive);
    root.addEventListener("touchstart", release, passive);
    root.addEventListener("pointerdown", release, passive);
    root.addEventListener("keydown", release, passive);
    root.addEventListener("scroll", schedule, passive);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener("wheel", release);
      root.removeEventListener("touchstart", release);
      root.removeEventListener("pointerdown", release);
      root.removeEventListener("keydown", release);
      root.removeEventListener("scroll", schedule);
    };
  }, [idKey, scrollRoot]);

  function go(event: MouseEvent<HTMLAnchorElement>, id: string) {
    const root = scrollRoot.current;
    const heading = root?.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!root || !heading) return;
    event.preventDefault();
    pinned.current = id;
    setMeasured(id);
    setOpen(false);
    root.scrollTo({
      top: scrollTopFor(root, heading),
      behavior: scrollBehavior(),
    });
    focusHeading(heading);
    onNavigate?.(id);
  }

  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    toggle.current?.focus();
  }

  // 좁은 화면에서 펼친 목록은 포커스가 목차 밖으로 나가면 닫는다.
  function closeWhenLeaving(event: FocusEvent<HTMLElement>) {
    if (open && !event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }

  const link = (section: TocSection) => (
    <a
      href={`#${section.id}`}
      aria-current={section.id === current?.id ? "location" : undefined}
      onClick={(event) => go(event, section.id)}
      onKeyDown={closeOnEscape}
    >
      {section.title}
    </a>
  );

  return (
    <div className="toc-layout">
      <div className="toc-grid">
        <nav
          className="toc-nav"
          aria-label={label}
          data-open={open || undefined}
          onBlur={closeWhenLeaving}
        >
          <button
            ref={toggle}
            type="button"
            className="toc-toggle"
            aria-expanded={open}
            aria-controls={listId}
            aria-label={toggleLabel}
            onClick={() => setOpen(!open)}
            onKeyDown={closeOnEscape}
          >
            <ListTree size={17} aria-hidden />
            <span>목차</span>
            <span className="toc-toggle-current">{current?.title}</span>
            <ChevronDown size={17} className="toc-caret" aria-hidden />
          </button>
          <p className="toc-caption" aria-hidden>
            목차
          </p>
          <ol id={listId} className="toc-list">
            {groups.map((group) => (
              <li key={group.section.id}>
                {link(group.section)}
                {group.subsections.length > 0 && (
                  <ol>
                    {group.subsections.map((section) => (
                      <li key={section.id}>{link(section)}</li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="toc-body">
          <div ref={bar} className="toc-progress" aria-hidden>
            <span />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
