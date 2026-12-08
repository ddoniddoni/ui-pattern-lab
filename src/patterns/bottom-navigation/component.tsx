"use client";

import type { LucideIcon } from "lucide-react";
import {
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import "./bottom-navigation.css";

// 이만큼 움직여야 방향으로 본다. 손이 조금 떨려도 탭 바가 깜빡이지 않는다.
const tolerance = 8;
// 맨 위 근처에서는 늘 탭 바를 보여 준다.
const topZone = 32;

export type BottomNavItem<Id extends string = string> = {
  id: Id;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
  badgeLabel?: string;
};

type Props<Id extends string> = {
  label: string;
  items: readonly BottomNavItem<Id>[];
  current: Id;
  onNavigate: (id: Id) => void;
  hideOnScroll?: boolean;
  children: ReactNode;
};

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function linkName({ label, badge, badgeLabel }: BottomNavItem) {
  if (!badge) return undefined;
  return label + ", " + (badgeLabel ?? "새 항목") + " " + badge + "개";
}

export function BottomNavigation<Id extends string>({
  label,
  items,
  current,
  onNavigate,
  hideOnScroll = false,
  children,
}: Props<Id>) {
  const viewport = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<string, number>());
  const lastTop = useRef(0);
  const [hidden, setHidden] = useState(false);
  const [message, setMessage] = useState("");
  const [seen, setSeen] = useState({ current, hideOnScroll });
  const active = items.find((item) => item.id === current);
  const concealed = hideOnScroll && hidden;

  // 화면이 바뀌거나 설정이 바뀌면 숨겨 둔 탭 바를 다시 꺼낸다.
  if (seen.current !== current || seen.hideOnScroll !== hideOnScroll) {
    setSeen({ current, hideOnScroll });
    setHidden(false);
  }

  // 새 화면이 그려진 직후, 그 화면에서 마지막으로 보던 위치로 돌려놓는다.
  useLayoutEffect(() => {
    const top = positions.current.get(current) ?? 0;
    lastTop.current = top;
    viewport.current?.scrollTo({ top, behavior: "auto" });
  }, [current]);

  function handleScroll(element: HTMLDivElement) {
    const top = element.scrollTop;
    positions.current.set(current, top);
    if (top < topZone) {
      lastTop.current = top;
      setHidden(false);
      return;
    }
    const delta = top - lastTop.current;
    if (Math.abs(delta) < tolerance) return;
    lastTop.current = top;
    setHidden(hideOnScroll && delta > 0 && !reducedMotion());
  }

  function select(
    event: MouseEvent<HTMLAnchorElement>,
    item: BottomNavItem<Id>,
  ) {
    // 주소와 방문 기록은 그대로 두고 화면 전환은 onNavigate에 맡긴다.
    event.preventDefault();
    if (item.id !== current) {
      // 아직 처리되지 않은 스크롤 이벤트가 있어도 떠나는 화면의 위치를 남긴다.
      positions.current.set(current, viewport.current?.scrollTop ?? 0);
      setMessage(item.label + " 화면");
      onNavigate(item.id);
      return;
    }
    setMessage(item.label + " 맨 위로 이동");
    viewport.current?.scrollTo({
      top: 0,
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  }

  return (
    <div className="bnav">
      <div
        className="bnav-view"
        role="region"
        aria-label={(active?.label ?? "") + " 화면"}
        tabIndex={0}
        ref={viewport}
        onScroll={(event) => handleScroll(event.currentTarget)}
      >
        {children}
      </div>
      <nav
        className="bnav-bar"
        aria-label={label}
        data-hidden={concealed}
        onFocus={() => setHidden(false)}
      >
        <ul>
          {items.map((item) => {
            const Icon = item.icon;
            const selected = item.id === current;
            return (
              <li key={item.id}>
                <a
                  className="bnav-link"
                  href={item.href}
                  aria-current={selected ? "page" : undefined}
                  aria-label={linkName(item)}
                  onClick={(event) => select(event, item)}
                >
                  <span className="bnav-icon">
                    <Icon
                      size={22}
                      strokeWidth={selected ? 2.4 : 2}
                      aria-hidden
                    />
                    {item.badge ? (
                      <span className="bnav-badge" aria-hidden>
                        {item.badge > 99 ? "99+" : item.badge}
                      </span>
                    ) : null}
                  </span>
                  <span className="bnav-label">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <p className="sr-only" role="status">
        {message}
      </p>
    </div>
  );
}
