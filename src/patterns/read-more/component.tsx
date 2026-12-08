"use client";

import { ChevronDown } from "lucide-react";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { measureLines, scrollBehavior, scrollPortTop } from "./visible-lines";
import "./read-more.css";

type Props = {
  children: ReactNode;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  // 접었을 때 보여 줄 줄 수
  lines?: number;
  // 버튼 이름 앞에 붙여 여러 글의 버튼을 구분한다. 예: "김하늘 님 후기"
  label?: string;
  moreLabel?: string;
  lessLabel?: string;
};

export function ReadMore({
  children,
  expanded,
  onExpandedChange,
  lines = 3,
  label,
  moreLabel = "더 보기",
  lessLabel = "접기",
}: Props) {
  const boxId = useId();
  const count = Math.max(1, Math.round(lines));
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const clip = useRef(0);
  // null은 아직 재지 않은 상태다. 서버 렌더와 첫 화면에서는 넘침을 모른다.
  const [overflow, setOverflow] = useState<boolean | null>(null);
  const [excerpt, setExcerpt] = useState("");
  const buttonText = expanded ? lessLabel : moreLabel;
  // 접힌 동안에는 전체 글을 숨기고 보이는 줄까지의 글만 읽히게 한다.
  const hideRest = !expanded && overflow === true && excerpt !== "";
  // 펼친 채로 너비가 넓어져 넘침이 사라져도 포커스를 잃지 않게 버튼을 둔다.
  const showButton = overflow !== false || expanded;

  useLayoutEffect(() => {
    const frame = box.current;
    const node = text.current;
    if (!frame || !node) return;
    // 너비가 바뀌거나 글꼴을 늦게 받아 줄이 다시 나뉘면 글의 크기가
    // 바뀌므로 그때마다 다시 잰다. 처음 관찰을 시작할 때도 한 번 불린다.
    const observer = new ResizeObserver(() => {
      const next = measureLines(node, count);
      clip.current = next.clip;
      frame.style.setProperty("--read-more-full", `${next.full}px`);
      frame.style.setProperty("--read-more-clip", `${next.clip}px`);
      setOverflow(next.overflow);
      setExcerpt(next.excerpt);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [count]);

  // 접으면 글 상자가 줄어 버튼이 위로 올라간다. 버튼이 스크롤 영역 위로
  // 벗어나게 되면 글 상자 위쪽으로 스크롤해 버튼을 다시 보이게 한다.
  function keepButtonInView() {
    const host = root.current;
    const frame = box.current;
    const control = button.current;
    if (!host || !frame || !control) return;
    const shrink = frame.getBoundingClientRect().height - clip.current;
    const top = control.getBoundingClientRect().top - shrink;
    if (top >= scrollPortTop(host)) return;
    host.scrollIntoView({ block: "start", behavior: scrollBehavior() });
  }

  function toggle() {
    if (expanded) keepButtonInView();
    onExpandedChange(!expanded);
  }

  return (
    <div
      ref={root}
      className="read-more"
      data-expanded={expanded}
      data-overflow={overflow ?? undefined}
      style={{ "--read-more-lines": count } as CSSProperties}
    >
      <div ref={box} id={boxId} className="read-more-box">
        <div
          ref={text}
          className="read-more-text"
          aria-hidden={hideRest || undefined}
        >
          {children}
        </div>
        {hideRest && <p className="read-more-excerpt">{excerpt}</p>}
      </div>
      {showButton && (
        <button
          ref={button}
          type="button"
          className="read-more-toggle"
          aria-expanded={expanded}
          aria-controls={boxId}
          aria-label={label ? `${label} ${buttonText}` : undefined}
          data-pending={overflow === null || undefined}
          onClick={toggle}
        >
          {buttonText}
          <ChevronDown size={16} strokeWidth={2.2} aria-hidden />
        </button>
      )}
    </div>
  );
}
