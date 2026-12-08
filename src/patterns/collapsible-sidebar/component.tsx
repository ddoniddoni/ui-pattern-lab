"use client";

import {
  ChevronDown,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import "./collapsible-sidebar.css";

export type SidebarLink = {
  id: string;
  label: string;
  // 없으면 `#id`를 쓴다. 실제 이동은 onNavigate를 받은 쪽이 맡는다.
  href?: string;
};

export type SidebarItem = SidebarLink & {
  icon: ReactNode;
  // 하위 항목이 있으면 이 항목은 링크가 아니라 하위 메뉴를 여는 버튼이 된다.
  children?: readonly SidebarLink[];
};

type Props = {
  label: string;
  brand: string;
  brandIcon: ReactNode;
  items: readonly SidebarItem[];
  current: string;
  onNavigate: (id: string) => void;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  // 본문 위 줄에 메뉴 버튼과 함께 놓을 내용. 검색칸 같은 도구를 둔다.
  toolbar?: ReactNode;
  children: ReactNode;
};

type NavigateHandler = (
  event: MouseEvent<HTMLAnchorElement>,
  id: string,
) => void;

// CSS의 @container sidebar-frame (width < 720px)과 같은 값이다.
const narrowWidth = 720;

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.closest("input, textarea, select") !== null
  );
}

function hasModifier(event: KeyboardEvent) {
  return event.ctrlKey || event.metaKey || event.altKey;
}

function visibleStops(root: HTMLElement | null) {
  if (!root) return [];
  return Array.from(
    root.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)"),
  ).filter((element) => element.getClientRects().length > 0);
}

function linkHref(link: SidebarLink) {
  return link.href ?? `#${link.id}`;
}

export function CollapsibleSidebar({
  label,
  brand,
  brandIcon,
  items,
  current,
  onNavigate,
  collapsed,
  onCollapsedChange,
  toolbar,
  children,
}: Props) {
  const panelId = useId();
  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const groupButtons = useRef(new Map<string, HTMLButtonElement>());
  // 서랍을 닫은 뒤 메뉴 버튼으로 돌아갈지. 본문의 inert가 풀린 다음 옮긴다.
  const restoreMenu = useRef(false);
  const hovered = useRef<Element | null>(null);
  const parentOf = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items)
      for (const child of item.children ?? []) map.set(child.id, item.id);
    return map;
  }, [items]);
  const [narrow, setNarrow] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(() => {
    const parent = parentOf.get(current);
    return new Set(parent ? [parent] : []);
  });
  const [flyout, setFlyout] = useState<string | null>(null);
  const [tipsMuted, setTipsMuted] = useState(false);
  // 좁은 화면의 서랍은 접힘 상태와 상관없이 이름을 모두 보여 준다.
  const iconOnly = collapsed && !narrow;
  const drawerShown = narrow && drawerOpen;
  const activeFlyout = iconOnly ? flyout : null;

  function groupBox(id: string | null) {
    return id ? groupButtons.current.get(id)?.parentElement : undefined;
  }

  function closeDrawer(restore: boolean) {
    restoreMenu.current = restore;
    setDrawerOpen(false);
  }

  function closeFlyout(restore: boolean) {
    if (!activeFlyout) return;
    if (restore) groupButtons.current.get(activeFlyout)?.focus();
    setFlyout(null);
  }

  function toggleCollapsed() {
    // 하위 메뉴 안에 포커스가 있으면 사라지기 전에 상위 버튼으로 옮긴다.
    const active = document.activeElement;
    const sub =
      active instanceof HTMLElement
        ? active.closest<HTMLElement>("[data-sidebar-sub]")
        : null;
    const owner = sub?.dataset.sidebarSub;
    if (owner && panel.current?.contains(sub))
      groupButtons.current.get(owner)?.focus();
    setFlyout(null);
    onCollapsedChange(!collapsed);
  }

  function toggleGroup(id: string) {
    if (iconOnly) {
      setFlyout((open) => (open === id ? null : id));
      return;
    }
    setOpenGroups((open) => {
      const next = new Set(open);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  const navigate: NavigateHandler = (event, id) => {
    // 주소는 바꾸지 않는다. 라우터 이동은 onNavigate를 받은 쪽에서 한다.
    event.preventDefault();
    const parent = parentOf.get(id);
    if (parent)
      setOpenGroups((open) =>
        open.has(parent) ? open : new Set(open).add(parent),
      );
    closeFlyout(true);
    if (drawerShown) closeDrawer(true);
    onNavigate(id);
  };

  function escape(event: KeyboardEvent) {
    if (activeFlyout) {
      event.preventDefault();
      closeFlyout(true);
    } else if (drawerShown) {
      event.preventDefault();
      closeDrawer(true);
    } else {
      setTipsMuted(true);
    }
  }

  // 서랍이 열린 동안 Tab은 서랍 안에서 돈다.
  function trapTab(event: KeyboardEvent) {
    if (!drawerShown) return;
    const stops = visibleStops(panel.current);
    const first = stops[0];
    const last = stops.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function moveInFlyout(event: KeyboardEvent) {
    const box = groupBox(activeFlyout);
    if (!box) return;
    const links = Array.from(
      box.querySelectorAll<HTMLElement>(".sidebar-sub a[href]"),
    );
    const at = links.findIndex((link) => link === document.activeElement);
    if (at < 0) return;
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    links[(at + step + links.length) % links.length].focus();
  }

  // [ 키는 이 영역 안에 포커스가 있을 때만 듣고, 글을 입력하는 칸에서는 글자로 둔다.
  function shortcut(event: KeyboardEvent) {
    if (hasModifier(event) || event.isComposing || event.repeat) return;
    if (narrow || isTyping(event.target)) return;
    event.preventDefault();
    toggleCollapsed();
  }

  const keyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") escape(event);
    else if (event.key === "Tab") trapTab(event);
    else if (event.key === "ArrowDown" || event.key === "ArrowUp")
      moveInFlyout(event);
    else if (event.key === "[") shortcut(event);
  });

  const focusOut = useEffectEvent((event: FocusEvent) => {
    const box = groupBox(activeFlyout);
    const next = event.relatedTarget;
    if (box && next instanceof Node && !box.contains(next)) setFlyout(null);
  });

  // Escape로 숨긴 이름표는 다른 항목으로 옮겨 가면 다시 보인다.
  const pointerOver = useEffectEvent((event: PointerEvent) => {
    const node = event.target;
    const item =
      node instanceof Element
        ? node.closest(".sidebar-item, .sidebar-toggle-wrap")
        : null;
    if (item === hovered.current) return;
    hovered.current = item;
    setTipsMuted(false);
  });

  const pressOutside = useEffectEvent((event: PointerEvent) => {
    const node = event.target;
    if (!(node instanceof Node)) return;
    if (activeFlyout && !groupBox(activeFlyout)?.contains(node))
      setFlyout(null);
    if (drawerShown && !panel.current?.contains(node)) {
      const inside = frame.current?.contains(node) ?? false;
      // 어두운 바깥이 사라진 뒤 이어지는 mousedown이 포커스를 본문으로 빼앗지 않게 한다.
      if (inside) event.preventDefault();
      closeDrawer(inside);
    }
  });

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width < narrowWidth;
      setNarrow(next);
      if (!next) setDrawerOpen(false);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = frame.current;
    if (!root) return;
    const onKeyDown = (event: KeyboardEvent) => keyDown(event);
    const onFocusIn = () => setTipsMuted(false);
    const onFocusOut = (event: FocusEvent) => focusOut(event);
    const onPointerOver = (event: PointerEvent) => pointerOver(event);
    root.addEventListener("keydown", onKeyDown);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    root.addEventListener("pointerover", onPointerOver);
    return () => {
      root.removeEventListener("keydown", onKeyDown);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("pointerover", onPointerOver);
    };
  }, []);

  const watchOutside = activeFlyout !== null || drawerShown;
  useEffect(() => {
    if (!watchOutside) return;
    const onPointerDown = (event: PointerEvent) => pressOutside(event);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () =>
      document.removeEventListener("pointerdown", onPointerDown, true);
  }, [watchOutside]);

  useEffect(() => {
    if (drawerShown) {
      // 서랍이 미끄러져 들어오는 동안 영역이 옆으로 스크롤되지 않게 한다.
      const stops = visibleStops(panel.current);
      const target =
        stops.find((stop) => stop.getAttribute("aria-current") === "page") ??
        stops[0];
      target?.focus({ preventScroll: true });
      return;
    }
    if (!restoreMenu.current) return;
    restoreMenu.current = false;
    menuButton.current?.focus();
  }, [drawerShown]);

  useEffect(() => {
    if (!activeFlyout) return;
    const button = groupButtons.current.get(activeFlyout);
    const first = button?.parentElement?.querySelector<HTMLElement>(
      ".sidebar-sub a[href]",
    );
    first?.focus();
  }, [activeFlyout]);

  return (
    <div
      ref={frame}
      className="sidebar-frame"
      data-tips-muted={tipsMuted || undefined}
    >
      <div
        className="sidebar-shell"
        data-collapsed={iconOnly || undefined}
        data-drawer-open={drawerShown || undefined}
      >
        <div
          ref={panel}
          id={panelId}
          className="sidebar-panel"
          role={drawerShown ? "dialog" : undefined}
          aria-modal={drawerShown || undefined}
          aria-label={drawerShown ? label : undefined}
        >
          <div className="sidebar-head">
            <span className="sidebar-brand">
              <span className="sidebar-icon" aria-hidden>
                {brandIcon}
              </span>
              <span className="sidebar-label">{brand}</span>
            </span>
            <span className="sidebar-toggle-wrap">
              <button
                type="button"
                className="sidebar-toggle"
                aria-label="사이드바"
                aria-expanded={!collapsed}
                aria-controls={panelId}
                aria-keyshortcuts="["
                onClick={toggleCollapsed}
              >
                {collapsed ? (
                  <PanelLeftOpen size={20} aria-hidden />
                ) : (
                  <PanelLeftClose size={20} aria-hidden />
                )}
              </button>
              <span className="sidebar-tip" aria-hidden>
                {collapsed ? "사이드바 펴기" : "사이드바 접기"}
                <kbd>[</kbd>
              </span>
            </span>
            <button
              type="button"
              className="sidebar-close"
              aria-label="메뉴 닫기"
              onClick={() => closeDrawer(true)}
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          <nav className="sidebar-nav" aria-label={label}>
            <ul className="sidebar-list">
              {items.map((item) =>
                item.children ? (
                  <SidebarGroup
                    key={item.id}
                    ref={(element) => {
                      if (element) groupButtons.current.set(item.id, element);
                      return () => {
                        groupButtons.current.delete(item.id);
                      };
                    }}
                    item={item}
                    links={item.children}
                    open={
                      iconOnly
                        ? activeFlyout === item.id
                        : openGroups.has(item.id)
                    }
                    current={current}
                    hasCurrent={parentOf.get(current) === item.id}
                    iconOnly={iconOnly}
                    onToggle={() => toggleGroup(item.id)}
                    onNavigate={navigate}
                  />
                ) : (
                  <SidebarEntry
                    key={item.id}
                    item={item}
                    current={item.id === current}
                    iconOnly={iconOnly}
                    onNavigate={navigate}
                  />
                ),
              )}
            </ul>
          </nav>
        </div>
        {drawerShown && <div className="sidebar-scrim" aria-hidden />}
        <div className="sidebar-main" inert={drawerShown}>
          <div className="sidebar-topbar">
            <button
              ref={menuButton}
              type="button"
              className="sidebar-menu"
              aria-haspopup="dialog"
              aria-expanded={drawerShown}
              aria-controls={panelId}
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={20} aria-hidden />
              메뉴
            </button>
            {toolbar}
          </div>
          <div className="sidebar-content">{children}</div>
        </div>
      </div>
    </div>
  );
}

// 접힌 상태에서 보이는 이름표. 링크가 같은 이름을 이미 가지므로 화면 읽기 도구에는 숨긴다.
function Tip({ text }: { text: string }) {
  return (
    <span className="sidebar-tip" aria-hidden>
      {text}
    </span>
  );
}

type EntryProps = {
  item: SidebarItem;
  current: boolean;
  iconOnly: boolean;
  onNavigate: NavigateHandler;
};

function SidebarEntry({ item, current, iconOnly, onNavigate }: EntryProps) {
  return (
    <li className="sidebar-item">
      <a
        className="sidebar-link"
        href={linkHref(item)}
        aria-current={current ? "page" : undefined}
        onClick={(event) => onNavigate(event, item.id)}
      >
        <span className="sidebar-icon" aria-hidden>
          {item.icon}
        </span>
        <span className="sidebar-label">{item.label}</span>
      </a>
      {iconOnly && <Tip text={item.label} />}
    </li>
  );
}

type GroupProps = {
  ref: Ref<HTMLButtonElement>;
  item: SidebarItem;
  links: readonly SidebarLink[];
  open: boolean;
  current: string;
  hasCurrent: boolean;
  iconOnly: boolean;
  onToggle: () => void;
  onNavigate: NavigateHandler;
};

// 펼친 상태에서는 아래로 펼치는 목록, 접힌 상태에서는 옆에 뜨는 작은 메뉴가 된다.
function SidebarGroup({
  ref,
  item,
  links,
  open,
  current,
  hasCurrent,
  iconOnly,
  onToggle,
  onNavigate,
}: GroupProps) {
  const subId = useId();
  return (
    <li className="sidebar-item">
      <button
        ref={ref}
        type="button"
        className="sidebar-link sidebar-group"
        aria-expanded={open}
        aria-controls={subId}
        data-has-current={hasCurrent || undefined}
        onClick={onToggle}
      >
        <span className="sidebar-icon" aria-hidden>
          {item.icon}
        </span>
        <span className="sidebar-label">{item.label}</span>
        <ChevronDown className="sidebar-chevron" size={16} aria-hidden />
      </button>
      {iconOnly && !open && <Tip text={item.label} />}
      <div
        id={subId}
        className="sidebar-sub"
        data-sidebar-sub={item.id}
        hidden={!open}
      >
        {iconOnly && (
          <p className="sidebar-sub-title" aria-hidden>
            {item.label}
          </p>
        )}
        <ul aria-label={item.label}>
          {links.map((link) => (
            <li key={link.id}>
              <a
                className="sidebar-sublink"
                href={linkHref(link)}
                aria-current={link.id === current ? "page" : undefined}
                onClick={(event) => onNavigate(event, link.id)}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
