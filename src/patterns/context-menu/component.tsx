"use client";

import { Ellipsis } from "lucide-react";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import "./context-menu.css";

export type ContextMenuItem = {
  id: string;
  label: string;
  onSelect: () => void;
  icon?: ReactNode;
  // KeyboardEvent.key 값. 대상에 포커스가 있을 때 이 키로 바로 실행한다.
  shortcut?: string;
  // 위험한 동작은 메뉴에서 바로 실행하지 않고 confirm 문장으로 한 번 더 묻는다.
  danger?: boolean;
  confirm?: string;
  disabled?: boolean;
};

type Point = { x: number; y: number };

type OpenRequest = {
  target: string;
  name: string;
  point: Point;
  opener: HTMLElement;
  // 터치로 길게 눌러 열 때는 손을 뗄 때 포커스가 대상으로 돌아가므로 옮기지 않는다.
  focus: boolean;
  // 더 보기 버튼처럼 기준점의 왼쪽으로 펼치고 싶을 때 켠다.
  alignEnd?: boolean;
  confirm?: ContextMenuItem;
};

type OpenState = {
  target: string;
  name: string;
  point: Point;
  focus: boolean;
  alignEnd: boolean;
  confirm: ContextMenuItem | null;
};

type Controller = {
  hintId: string;
  openTarget: string | null;
  items: (target: string) => readonly ContextMenuItem[];
  show: (request: OpenRequest) => void;
  close: (restore: boolean) => void;
};

const ControllerContext = createContext<Controller | null>(null);

function useController() {
  const controller = use(ControllerContext);
  if (!controller) throw new Error("ContextMenu 안에서 사용해 주세요.");
  return controller;
}

const edge = 8;
const holdMs = 500;
const moveTolerance = 10;
const initials = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";

// 한 축에서 메뉴의 시작 좌표를 정한다. 넘치면 반대쪽으로 펼치고, 그래도 넘치면 안쪽 끝에 붙인다.
// reverse는 처음부터 반대쪽(왼쪽이나 위쪽)으로 펼치기를 원할 때 쓴다.
function fit(
  point: number,
  size: number,
  start: number,
  end: number,
  reverse = false,
) {
  const at = Math.min(Math.max(point, start), end);
  const forward = at + size <= end;
  const backward = at - size >= start;
  if (forward && !(reverse && backward)) return at;
  if (backward) return at - size;
  return Math.max(start, end - size);
}

function place(
  popup: HTMLElement,
  area: HTMLElement,
  bounds: HTMLElement,
  open: OpenState,
) {
  const own = area.getBoundingClientRect();
  const box = bounds.getBoundingClientRect();
  const left = Math.max(box.left, 0) + edge;
  const right = Math.min(box.right, document.documentElement.clientWidth);
  const top = Math.max(box.top, 0) + edge;
  const bottom = Math.min(box.bottom, window.innerHeight);
  const { point, alignEnd } = open;
  const x = fit(point.x, popup.offsetWidth, left, right - edge, alignEnd);
  const y = fit(point.y, popup.offsetHeight, top, bottom - edge);
  popup.style.setProperty("left", `${x - own.left}px`);
  popup.style.setProperty("top", `${y - own.top}px`);
}

function focusAt(menu: HTMLElement | null, index: number) {
  const item = menu?.children[index];
  if (item instanceof HTMLElement) item.focus({ preventScroll: true });
}

// 한글은 첫 글자의 초성으로도 찾는다. 'ㅅ'을 누르면 '삭제'로 간다.
function startsWith(label: string, key: string) {
  const first = label.charAt(0).toLowerCase();
  const code = first.charCodeAt(0) - 0xac00;
  const initial =
    code >= 0 && code < 11172 ? initials[Math.floor(code / 588)] : first;
  return first === key || initial === key;
}

function typeAhead(
  key: string,
  index: number,
  items: readonly ContextMenuItem[],
) {
  if (key.length !== 1 || key === " ") return null;
  const wanted = key.toLowerCase();
  for (let step = 1; step <= items.length; step += 1) {
    const at = (index + step) % items.length;
    if (startsWith(items[at].label, wanted)) return at;
  }
  return null;
}

function nextIndex(
  key: string,
  index: number,
  items: readonly ContextMenuItem[],
) {
  const last = items.length - 1;
  if (key === "ArrowDown") return index === last ? 0 : index + 1;
  if (key === "ArrowUp") return index === 0 ? last : index - 1;
  if (key === "Home" || key === "PageUp") return 0;
  if (key === "End" || key === "PageDown") return last;
  return typeAhead(key, index, items);
}

function hasModifier(event: KeyboardEvent) {
  return event.ctrlKey || event.metaKey || event.altKey;
}

function isMenuKey(event: KeyboardEvent) {
  return event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");
}

// 키보드로 열 때는 대상의 왼쪽 아래에 놓는다.
function keyboardPoint(element: HTMLElement): Point {
  const box = element.getBoundingClientRect();
  return { x: box.left + 16, y: box.bottom - 4 };
}

type Props = {
  label: string;
  items: (target: string) => readonly ContextMenuItem[];
  children: ReactNode;
  hint?: string;
  // 메뉴를 가둘 영역. 없으면 대상 영역 안에 둔다. 화면 밖으로는 항상 나가지 않는다.
  boundary?: RefObject<HTMLElement | null>;
};

// 누른 곳이 포커스를 받지 않는 자리라면 기본 동작이 끝난 뒤 연 곳으로 돌려준다.
function focusLater(timer: { current: number }, back: HTMLElement | null) {
  window.clearTimeout(timer.current);
  timer.current = window.setTimeout(() => {
    if (document.activeElement === document.body && back?.isConnected)
      back.focus({ preventScroll: true });
  });
}

export function ContextMenu({
  label,
  items,
  children,
  hint = "메뉴 키나 Shift+F10으로 동작 메뉴를 열 수 있어요.",
  boundary,
}: Props) {
  const hintId = useId();
  const [open, setOpen] = useState<OpenState | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const active = useRef<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  // 바깥을 누른 뒤 포커스를 돌려주는 타이머. 메뉴가 닫혀도 한 번은 돌아야 한다.
  const refocus = useRef(0);
  const isOpen = open !== null;

  const close = useCallback((restore: boolean) => {
    if (active.current === null) return;
    active.current = null;
    setOpen(null);
    if (restore) opener.current?.focus({ preventScroll: true });
  }, []);

  const show = useCallback((request: OpenRequest) => {
    active.current = request.target;
    opener.current = request.opener;
    setOpen({
      target: request.target,
      name: request.name,
      point: request.point,
      focus: request.focus,
      alignEnd: request.alignEnd ?? false,
      confirm: request.confirm ?? null,
    });
  }, []);

  useLayoutEffect(() => {
    const element = popup.current;
    const root = area.current;
    if (!open || !element || !root) return;
    place(element, root, boundary?.current ?? root, open);
    if (open.focus || open.confirm)
      element.querySelector("button")?.focus({ preventScroll: true });
  }, [open, boundary]);

  useEffect(() => {
    if (!isOpen) return;
    function outside(event: globalThis.PointerEvent) {
      const node = event.target;
      if (!(node instanceof Node) || popup.current?.contains(node)) return;
      const back = opener.current;
      // 더 보기 버튼은 자기 클릭으로 메뉴를 닫는다.
      if (back?.hasAttribute("data-context-more") && back.contains(node))
        return;
      close(false);
      focusLater(refocus, back);
    }
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [isOpen, close]);

  useEffect(() => () => window.clearTimeout(refocus.current), []);

  function run(item: ContextMenuItem) {
    if (item.disabled) return;
    if (item.danger) {
      setOpen((state) => state && { ...state, confirm: item });
      return;
    }
    close(true);
    item.onSelect();
  }

  function confirmRun(item: ContextMenuItem) {
    close(true);
    item.onSelect();
  }

  function leave(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (
      next instanceof Node &&
      !event.currentTarget.contains(next) &&
      next !== opener.current
    )
      close(false);
  }

  const openTarget = open?.target ?? null;
  const controller = useMemo(
    () => ({ hintId, openTarget, items, show, close }),
    [hintId, openTarget, items, show, close],
  );

  return (
    <ControllerContext value={controller}>
      <div className="context-area" ref={area}>
        {children}
        <p id={hintId} className="context-hint">
          {hint}
        </p>
        {open &&
          (open.confirm ? (
            <ConfirmPanel
              ref={popup}
              item={open.confirm}
              onCancel={() => close(true)}
              onConfirm={confirmRun}
              onBlur={leave}
            />
          ) : (
            <MenuPanel
              ref={popup}
              label={`${open.name} ${label}`}
              items={items(open.target)}
              onRun={run}
              onClose={close}
              onBlur={leave}
            />
          ))}
      </div>
    </ControllerContext>
  );
}

type MenuPanelProps = {
  ref: Ref<HTMLDivElement>;
  label: string;
  items: readonly ContextMenuItem[];
  onRun: (item: ContextMenuItem) => void;
  onClose: (restore: boolean) => void;
  onBlur: (event: FocusEvent<HTMLDivElement>) => void;
};

function MenuPanel({
  ref,
  label,
  items,
  onRun,
  onClose,
  onBlur,
}: MenuPanelProps) {
  function keyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose(true);
      return;
    }
    // 연 곳으로 포커스를 돌려준 뒤 기본 Tab 동작이 그다음 요소로 옮긴다.
    if (event.key === "Tab") {
      onClose(true);
      return;
    }
    if (hasModifier(event)) return;
    const next = nextIndex(event.key, index, items);
    if (next === null) return;
    event.preventDefault();
    focusAt(event.currentTarget.parentElement, next);
  }

  return (
    <div
      ref={ref}
      className="context-popup context-menu"
      role="menu"
      aria-label={label}
      onBlur={onBlur}
    >
      {items.map((item, index) => (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          tabIndex={-1}
          className="context-item"
          data-danger={item.danger || undefined}
          aria-disabled={item.disabled || undefined}
          aria-keyshortcuts={item.shortcut}
          onKeyDown={(event) => keyDown(event, index)}
          onClick={() => onRun(item)}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse")
              event.currentTarget.focus({ preventScroll: true });
          }}
        >
          {item.icon}
          <span className="context-item-label">{item.label}</span>
          {item.shortcut && <kbd aria-hidden>{item.shortcut}</kbd>}
        </button>
      ))}
    </div>
  );
}

type ConfirmPanelProps = {
  ref: Ref<HTMLDivElement>;
  item: ContextMenuItem;
  onCancel: () => void;
  onConfirm: (item: ContextMenuItem) => void;
  onBlur: (event: FocusEvent<HTMLDivElement>) => void;
};

function ConfirmPanel({
  ref,
  item,
  onCancel,
  onConfirm,
  onBlur,
}: ConfirmPanelProps) {
  const titleId = useId();

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
      return;
    }
    if (event.key !== "Tab") return;
    // 버튼 두 개 사이에서만 오간다.
    event.preventDefault();
    const button = event.currentTarget;
    const other = button.nextElementSibling ?? button.previousElementSibling;
    if (other instanceof HTMLElement) other.focus();
  }

  return (
    <div
      ref={ref}
      className="context-popup context-confirm"
      role="alertdialog"
      aria-labelledby={titleId}
      onBlur={onBlur}
    >
      <p id={titleId}>{item.confirm ?? `${item.label}할까요?`}</p>
      <div className="context-confirm-actions">
        <button type="button" onKeyDown={keyDown} onClick={onCancel}>
          취소
        </button>
        <button
          type="button"
          data-danger
          onKeyDown={keyDown}
          onClick={() => onConfirm(item)}
        >
          {item.label}
        </button>
      </div>
    </div>
  );
}

type Press = { id: number; x: number; y: number; timer: number };

type TargetProps = Omit<
  ComponentProps<"button">,
  | "type"
  | "name"
  | "onKeyDown"
  | "onContextMenu"
  | "onPointerDown"
  | "onPointerMove"
  | "onPointerUp"
  | "onPointerCancel"
> & {
  target: string;
  name: string;
};

export function ContextMenuTarget({
  target,
  name,
  className,
  onClick,
  children,
  ...rest
}: TargetProps) {
  const menu = useController();
  const press = useRef<Press | null>(null);
  // 길게 눌러 메뉴를 연 뒤 손을 떼며 생기는 클릭은 무시한다.
  const pressed = useRef(false);
  const isOpen = menu.openTarget === target;

  useEffect(() => () => window.clearTimeout(press.current?.timer), []);

  function cancelPress() {
    if (!press.current) return;
    window.clearTimeout(press.current.timer);
    press.current = null;
  }

  function openAt(opener: HTMLElement, point: Point, focus: boolean) {
    menu.show({ target, name, point, opener, focus });
  }

  function runShortcut(event: KeyboardEvent<HTMLButtonElement>) {
    if (hasModifier(event)) return;
    const item = menu
      .items(target)
      .find((entry) => entry.shortcut === event.key && !entry.disabled);
    if (!item) return;
    event.preventDefault();
    const opener = event.currentTarget;
    if (!item.danger) return item.onSelect();
    menu.show({
      target,
      name,
      point: keyboardPoint(opener),
      opener,
      focus: true,
      confirm: item,
    });
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    pressed.current = false;
    if (isMenuKey(event)) {
      event.preventDefault();
      openAt(event.currentTarget, keyboardPoint(event.currentTarget), true);
      return;
    }
    if (event.key === "Escape" && isOpen) {
      menu.close(true);
      return;
    }
    runShortcut(event);
  }

  function contextMenu(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    // 키보드로 이미 열었거나 길게 눌러 연 뒤에 따라온 이벤트다.
    if (isOpen) return;
    const touch = press.current !== null || pressed.current;
    cancelPress();
    const element = event.currentTarget;
    const fromKeyboard = event.clientX === 0 && event.clientY === 0;
    const point = fromKeyboard
      ? keyboardPoint(element)
      : { x: event.clientX, y: event.clientY };
    if (touch) pressed.current = true;
    openAt(element, point, !touch);
  }

  function pointerDown(event: PointerEvent<HTMLButtonElement>) {
    pressed.current = false;
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    cancelPress();
    const element = event.currentTarget;
    const point = { x: event.clientX, y: event.clientY };
    const timer = window.setTimeout(() => {
      press.current = null;
      pressed.current = true;
      openAt(element, point, false);
    }, holdMs);
    press.current = { id: event.pointerId, ...point, timer };
  }

  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    const start = press.current;
    if (!start || start.id !== event.pointerId) return;
    const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (moved > moveTolerance) cancelPress();
  }

  return (
    <button
      {...rest}
      type="button"
      className={className ? `context-target ${className}` : "context-target"}
      data-menu-open={isOpen || undefined}
      aria-describedby={menu.hintId}
      aria-keyshortcuts="Shift+F10 ContextMenu"
      onKeyDown={keyDown}
      onContextMenu={contextMenu}
      onPointerDown={pointerDown}
      onPointerMove={pointerMove}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
      onClick={(event) => {
        if (pressed.current) {
          pressed.current = false;
          return;
        }
        onClick?.(event);
      }}
    >
      {children}
    </button>
  );
}

type ButtonProps = {
  target: string;
  name: string;
  className?: string;
};

export function ContextMenuButton({ target, name, className }: ButtonProps) {
  const menu = useController();
  const expanded = menu.openTarget === target;

  function open(element: HTMLElement, point: Point, alignEnd = false) {
    menu.show({ target, name, point, opener: element, focus: true, alignEnd });
  }

  return (
    <button
      type="button"
      className={className ? `context-more ${className}` : "context-more"}
      data-context-more=""
      aria-haspopup="menu"
      aria-expanded={expanded}
      aria-label={`${name} 더 보기`}
      onClick={(event) => {
        if (expanded) return menu.close(true);
        // 사파리는 눌러도 버튼에 포커스를 주지 않으므로 돌아올 곳을 직접 넘긴다.
        const box = event.currentTarget.getBoundingClientRect();
        open(event.currentTarget, { x: box.right, y: box.bottom + 4 }, true);
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        if (!expanded)
          open(event.currentTarget, { x: event.clientX, y: event.clientY });
      }}
    >
      <Ellipsis size={20} aria-hidden />
    </button>
  );
}
