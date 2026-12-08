"use client";

import { ChevronDown, CircleCheck, LoaderCircle, RotateCw } from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type UIEvent,
} from "react";
import "./load-more-list.css";

type Props<T extends { id: string }> = {
  // 목록의 이름. 예: 물안개 산장 후기
  label: string;
  // 버튼과 알림 문구에 쓰는 항목 이름. 예: 후기
  itemName: string;
  // 지금까지 불러온 항목. 같은 항목은 같은 id를 유지한다.
  items: readonly T[];
  total: number;
  loading: boolean;
  // 마지막 불러오기에 실패했는지. 실패해도 items는 그대로 둔다.
  error: boolean;
  onLoadMore: () => void;
  // 목록 끝이 보이면 다음 묶음을 저절로 불러온다.
  auto: boolean;
  onAutoChange: (auto: boolean) => void;
  renderItem: (item: T) => ReactNode;
  // 처음 그릴 때 돌아갈 스크롤 위치. 상세 화면에서 돌아올 때 쓴다.
  initialScrollTop?: number;
  onScrollTopChange?: (top: number) => void;
};

type Seen = { count: number; error: boolean };

// 개수가 늘었거나 실패했을 때만 알린다. 다시 시도를 누르면 알림을 비운다.
function noticeFor(
  itemName: string,
  seen: Seen,
  count: number,
  error: boolean,
  total: number,
) {
  if (error && !seen.error) {
    return `${itemName} 불러오기에 실패했어요. 다시 시도를 눌러 주세요.`;
  }
  const added = count - seen.count;
  if (error || added <= 0) return "";
  const end = count >= total ? ` ${itemName} ${total}개를 모두 봤어요.` : "";
  const progress = `${total}개 중 ${count}개.${end}`;
  return `${itemName} ${added}개를 더 불러왔어요, ${progress}`;
}

function ButtonContent({
  itemName,
  loading,
  error,
}: {
  itemName: string;
  loading: boolean;
  error: boolean;
}) {
  if (loading) {
    return (
      <>
        <LoaderCircle className="load-more-spin" size={18} aria-hidden />
        불러오는 중…
      </>
    );
  }
  if (error) {
    return (
      <>
        <RotateCw size={18} aria-hidden />
        다시 시도
      </>
    );
  }
  return (
    <>
      <ChevronDown size={18} aria-hidden />
      {itemName} 더 보기
    </>
  );
}

export function LoadMoreList<T extends { id: string }>({
  label,
  itemName,
  items,
  total,
  loading,
  error,
  onLoadMore,
  auto,
  onAutoChange,
  renderItem,
  initialScrollTop = 0,
  onScrollTopChange,
}: Props<T>) {
  const hintId = useId();
  const errorId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // 처음 그린 항목은 나타나는 움직임 없이 보여 준다.
  const [firstCount] = useState(items.length);
  // 버튼으로 불러오면 이 순번의 항목, 곧 첫 새 항목으로 포커스를 옮긴다.
  const [focusFrom, setFocusFrom] = useState<number | null>(null);
  const [seen, setSeen] = useState<Seen>({ count: items.length, error });
  const [notice, setNotice] = useState("");

  // 이전 렌더와 비교해 알림 문구를 정한다.
  if (items.length !== seen.count || error !== seen.error) {
    setNotice(noticeFor(itemName, seen, items.length, error, total));
    setSeen({ count: items.length, error });
  }

  const hasMore = items.length < total;
  const watching = auto && hasMore && !loading && !error;
  const focusItem = focusFrom === null ? undefined : items[focusFrom];
  const focusId = focusItem?.id ?? null;

  function loadFromButton() {
    if (loading) return;
    setFocusFrom(items.length);
    onLoadMore();
  }

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    onScrollTopChange?.(event.currentTarget.scrollTop);
  }

  // 버튼에 포커스가 있을 때 저절로 불러오면 버튼이 사라질 수 있으므로,
  // 그때도 첫 새 항목으로 포커스를 옮긴다.
  const loadFromObserver = useEffectEvent(() => {
    if (document.activeElement === button.current) {
      setFocusFrom(items.length);
    }
    onLoadMore();
  });

  // 목록 끝이 스크롤 영역 아래 120px 안으로 들어오면 다음 묶음을 부른다.
  // 불러오는 중이거나 실패한 동안에는 지켜보지 않는다.
  useEffect(() => {
    const root = scroller.current;
    const target = foot.current;
    if (!watching || !root || !target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadFromObserver();
      },
      { root, rootMargin: "0px 0px 120px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [watching]);

  useEffect(() => {
    if (focusId === null) return;
    const selector = `[data-item-id="${CSS.escape(focusId)}"]`;
    list.current?.querySelector<HTMLElement>(selector)?.focus();
  }, [focusId]);

  // 그리기 전에 기억해 둔 위치로 돌아가 화면이 위에서 한 번 깜빡이지 않게 한다.
  const restoreScroll = useEffectEvent(() => {
    if (initialScrollTop <= 0) return;
    scroller.current?.scrollTo({ top: initialScrollTop, behavior: "instant" });
  });

  useLayoutEffect(() => {
    restoreScroll();
  }, []);

  return (
    <div className="load-more">
      <div className="load-more-tools">
        <p id={hintId} className="load-more-hint">
          자동 불러오기를 켜면 목록 끝에 닿을 때 다음 {itemName}를 불러와요.
        </p>
        <button
          type="button"
          className="load-more-auto"
          aria-pressed={auto}
          aria-describedby={hintId}
          onClick={() => onAutoChange(!auto)}
        >
          <span className="load-more-switch" aria-hidden />
          자동 불러오기
        </button>
      </div>
      <div ref={scroller} className="load-more-scroll" onScroll={handleScroll}>
        <ol
          ref={list}
          className="load-more-items"
          aria-label={label}
          aria-busy={loading}
        >
          {items.map((item, index) => (
            <li
              key={item.id}
              className="load-more-item"
              tabIndex={-1}
              data-item-id={item.id}
              data-fresh={index >= firstCount || undefined}
            >
              {renderItem(item)}
            </li>
          ))}
        </ol>
        <div ref={foot} className="load-more-foot">
          <p className="load-more-count">
            {total}개 중 {items.length}개
          </p>
          {hasMore ? (
            <button
              ref={button}
              type="button"
              className="load-more-button"
              aria-disabled={loading || undefined}
              aria-describedby={error ? errorId : undefined}
              data-error={error || undefined}
              onClick={loadFromButton}
            >
              <ButtonContent
                itemName={itemName}
                loading={loading}
                error={error}
              />
            </button>
          ) : (
            <p className="load-more-end">
              <CircleCheck size={18} aria-hidden />
              {itemName} {total}개를 모두 봤어요
            </p>
          )}
          <p id={errorId} className="load-more-error">
            {error ? `${itemName} 불러오기에 실패했어요.` : ""}
          </p>
        </div>
      </div>
      <p className="load-more-sr" role="status">
        {notice}
      </p>
    </div>
  );
}
