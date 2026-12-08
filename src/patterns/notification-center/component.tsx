"use client";

import { ArrowUp, Bell, CheckCheck, RotateCcw, X } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { usePopupPlacement } from "../use-popup-placement";
import "./notification-center.css";

export type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  // 받은 날짜(YYYY-MM-DD, UTC). today와 비교해 오늘, 어제, 이전으로 묶는다.
  date: string;
  // 목록에 그대로 보여 줄 시각 글자. 예: "10:24"
  time: string;
  read: boolean;
  icon?: ReactNode;
};

type Props<Item extends NotificationItem> = {
  items: readonly Item[];
  // 기준 날짜(YYYY-MM-DD, UTC). 서버와 브라우저가 같은 묶음을 그리게 한다.
  today: string;
  label?: string;
  onRead: (id: string) => void;
  onReadAll: () => void;
  onDismiss: (id: string) => void;
  // index는 지금 items에서 알림을 다시 넣을 자리다.
  onUndoDismiss: (item: Item, index: number) => void;
  onOpenItem: (item: Item) => void;
};

type Tab = "all" | "unread";

type Removed<Item> = { item: Item; index: number; next: string | null };

type Entry<Item> = { kind: "item" | "undo"; item: Item };

type Group<Item> = {
  key: string;
  label: string;
  entries: Entry<Item>[];
};

type FocusTarget =
  { kind: "title" } | { kind: "undo" } | { kind: "row"; id: string };

type Message = { key: string; text: string };

const undoMs = 5000;
const dayMs = 86_400_000;
const panelHeight = 480;
const tabs: readonly { id: Tab; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "unread", label: "읽지 않음" },
];
const buckets = [
  { key: "today", label: "오늘" },
  { key: "yesterday", label: "어제" },
  { key: "earlier", label: "이전" },
] as const;

function dayNumber(date: string) {
  return Math.floor(Date.parse(`${date}T00:00:00Z`) / dayMs);
}

// 0은 오늘, 1은 어제, 2는 이전. 날짜를 읽지 못하면 이전으로 둔다.
function bucketOf(date: string, today: string) {
  const diff = dayNumber(today) - dayNumber(date);
  if (diff <= 0) return 0;
  return diff === 1 ? 1 : 2;
}

// 지운 알림 자리에 되돌리기 줄을 넣고, 탭으로 거른 뒤 날짜별로 묶는다.
function groupItems<Item extends NotificationItem>(
  items: readonly Item[],
  removed: Removed<Item> | null,
  tab: Tab,
  today: string,
) {
  const entries = items.map((item): Entry<Item> => ({ kind: "item", item }));
  if (removed) {
    const at = removed.next
      ? entries.findIndex((entry) => entry.item.id === removed.next)
      : -1;
    entries.splice(at < 0 ? entries.length : at, 0, {
      kind: "undo",
      item: removed.item,
    });
  }
  const groups: Group<Item>[] = buckets.map((bucket) => ({
    ...bucket,
    entries: [],
  }));
  for (const entry of entries) {
    if (tab === "unread" && entry.item.read) continue;
    groups[bucketOf(entry.item.date, today)].entries.push(entry);
  }
  return groups.filter((group) => group.entries.length > 0);
}

function arrivalText(arrivals: readonly NotificationItem[], open: boolean) {
  if (open)
    return `새 알림 ${arrivals.length}개가 왔어요. 목록 위 버튼으로 볼 수 있어요.`;
  return arrivals.length === 1
    ? `새 알림: ${arrivals[0].title}`
    : `새 알림 ${arrivals.length}개가 왔어요.`;
}

function nextTabIndex(key: string, index: number, last: number) {
  switch (key) {
    case "ArrowRight":
      return index === last ? 0 : index + 1;
    case "ArrowLeft":
      return index === 0 ? last : index - 1;
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}

function NotificationTabs({
  prefix,
  tab,
  counts,
  onChange,
}: {
  prefix: string;
  tab: Tab;
  counts: Record<Tab, number>;
  onChange: (tab: Tab) => void;
}) {
  const buttons = useRef(new Map<Tab, HTMLButtonElement>());

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextTabIndex(event.key, index, tabs.length - 1);
    if (next === null) return;
    event.preventDefault();
    onChange(tabs[next].id);
    buttons.current.get(tabs[next].id)?.focus();
  }

  return (
    <div className="noti-tabs" role="tablist" aria-label="알림 거르기">
      {tabs.map(({ id, label }, index) => (
        <button
          key={id}
          ref={(node) => {
            if (!node) return;
            buttons.current.set(id, node);
            return () => {
              buttons.current.delete(id);
            };
          }}
          type="button"
          role="tab"
          id={`${prefix}-tab-${id}`}
          aria-controls={`${prefix}-list`}
          aria-selected={tab === id}
          aria-label={`${label} ${counts[id]}개`}
          tabIndex={tab === id ? 0 : -1}
          onClick={() => onChange(id)}
          onKeyDown={(event) => move(event, index)}
        >
          {label}
          <span className="noti-tab-count" aria-hidden="true">
            {counts[id]}
          </span>
        </button>
      ))}
    </div>
  );
}

function NotificationRow({
  item,
  when,
  rows,
  onOpen,
  onDismiss,
}: {
  item: NotificationItem;
  when: string;
  rows: RefObject<Map<string, HTMLButtonElement>>;
  onOpen: () => void;
  onDismiss: () => void;
}) {
  // 제목, 설명, 시각이 여러 칸으로 나뉘므로 읽을 문장을 따로 준다.
  const name = [
    item.read ? "" : "읽지 않음",
    item.title,
    `${when} ${item.time}`,
    item.detail,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <li className="noti-row" data-unread={item.read ? undefined : ""}>
      <button
        ref={(node) => {
          if (!node) return;
          rows.current.set(item.id, node);
          return () => {
            rows.current.delete(item.id);
          };
        }}
        type="button"
        className="noti-open"
        aria-label={name}
        onClick={onOpen}
      >
        <span className="noti-icon" aria-hidden="true">
          {item.icon ?? <Bell size={18} />}
        </span>
        <span className="noti-text">
          <strong>{item.title}</strong>
          <span>{item.detail}</span>
          <small>{item.time}</small>
        </span>
        <span className="noti-dot" aria-hidden="true" />
      </button>
      <button
        type="button"
        className="noti-dismiss"
        aria-label={`${item.title} 알림 지우기`}
        onClick={onDismiss}
      >
        <X size={17} aria-hidden />
      </button>
    </li>
  );
}

function UndoRow({
  item,
  undoRef,
  onUndo,
}: {
  item: NotificationItem;
  undoRef: RefObject<HTMLButtonElement | null>;
  onUndo: () => void;
}) {
  return (
    <li className="noti-undo">
      <span className="noti-undo-text">
        지웠어요
        <small>{item.title}</small>
      </span>
      <button
        ref={undoRef}
        type="button"
        aria-label={`${item.title} 알림 되돌리기`}
        onClick={onUndo}
      >
        <RotateCcw size={15} aria-hidden />
        되돌리기
      </button>
      <span className="noti-undo-time" aria-hidden="true" />
    </li>
  );
}

function NotificationList<Item extends NotificationItem>({
  prefix,
  groups,
  tab,
  rows,
  undoRef,
  onOpen,
  onDismiss,
  onUndo,
}: {
  prefix: string;
  groups: readonly Group<Item>[];
  tab: Tab;
  rows: RefObject<Map<string, HTMLButtonElement>>;
  undoRef: RefObject<HTMLButtonElement | null>;
  onOpen: (item: Item) => void;
  onDismiss: (item: Item) => void;
  onUndo: () => void;
}) {
  if (groups.length === 0)
    return (
      <p className="noti-empty">
        {tab === "unread" ? "읽지 않은 알림이 없어요." : "알림이 없어요."}
      </p>
    );
  return groups.map((group) => (
    <div key={group.key} className="noti-group">
      <h3 id={`${prefix}-${group.key}`}>{group.label}</h3>
      <ul aria-labelledby={`${prefix}-${group.key}`}>
        {group.entries.map(({ kind, item }) =>
          kind === "undo" ? (
            <UndoRow
              key={`undo-${item.id}`}
              item={item}
              undoRef={undoRef}
              onUndo={onUndo}
            />
          ) : (
            <NotificationRow
              key={item.id}
              item={item}
              when={group.label}
              rows={rows}
              onOpen={() => onOpen(item)}
              onDismiss={() => onDismiss(item)}
            />
          ),
        )}
      </ul>
    </div>
  ));
}

// 포커스를 받지 않는 곳을 눌렀다면 기본 동작이 끝난 뒤 종 버튼으로 돌려준다.
function focusLater(timer: { current: number }, back: HTMLElement | null) {
  window.clearTimeout(timer.current);
  timer.current = window.setTimeout(() => {
    if (document.activeElement === document.body)
      back?.focus({ preventScroll: true });
  });
}

export function NotificationCenter<Item extends NotificationItem>({
  items,
  today,
  label = "알림",
  onRead,
  onReadAll,
  onDismiss,
  onUndoDismiss,
  onOpenItem,
}: Props<Item>) {
  const prefix = useId();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("all");
  // 패널이 열려 있는 동안 도착해 아직 목록에 넣지 않은 알림 id.
  const [held, setHeld] = useState<readonly string[]>([]);
  const [known, setKnown] = useState<ReadonlySet<string>>(
    () => new Set(items.map((item) => item.id)),
  );
  const [removed, setRemoved] = useState<Removed<Item> | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const panel = usePopupPlacement<HTMLDivElement>(open, panelHeight);
  const wrap = useRef<HTMLDivElement>(null);
  const bell = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<string, HTMLButtonElement>());
  const refocus = useRef(0);
  const messageCount = useRef(0);

  // 처음 보는 id만 새 알림이다. 되돌린 알림은 아는 id라서 다시 알리지 않는다.
  const arrivals = items.filter((item) => !known.has(item.id));
  if (arrivals.length > 0) {
    const ids = arrivals.map((item) => item.id);
    setKnown(new Set([...known, ...ids]));
    if (open) setHeld([...held, ...ids]);
    setMessage({ key: ids[0], text: arrivalText(arrivals, open) });
  }

  const heldIds = new Set(held);
  const visible = items.filter((item) => !heldIds.has(item.id));
  const unread = items.filter((item) => !item.read).length;
  const counts = {
    all: visible.length,
    unread: visible.filter((item) => !item.read).length,
  };
  const groups = groupItems(visible, removed, tab, today);
  const bellLabel =
    unread > 0
      ? `${label}, 읽지 않음 ${unread}개`
      : `${label}, 읽지 않은 알림 없음`;

  useLayoutEffect(() => {
    if (!focusTarget) return;
    if (focusTarget.kind === "title") {
      title.current?.focus({ preventScroll: true });
      return;
    }
    const element =
      focusTarget.kind === "undo"
        ? undoButton.current
        : rows.current.get(focusTarget.id);
    (element ?? title.current)?.focus();
  }, [focusTarget]);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      const node = event.target;
      if (!(node instanceof Node) || wrap.current?.contains(node)) return;
      setOpen(false);
      setHeld([]);
      focusLater(refocus, bell.current);
    }
    function escape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      setHeld([]);
      bell.current?.focus({ preventScroll: true });
    }
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(refocus.current), []);

  // 지운 알림은 5초 동안 되돌릴 수 있다. 끝날 때 되돌리기에 있던 포커스는
  // 패널 제목으로 옮긴다.
  useEffect(() => {
    if (!removed) return;
    const timer = window.setTimeout(() => {
      const focused = document.activeElement === undoButton.current;
      setRemoved(null);
      if (focused) setFocusTarget({ kind: "title" });
    }, undoMs);
    return () => window.clearTimeout(timer);
  }, [removed]);

  function announce(text: string) {
    messageCount.current += 1;
    setMessage({ key: `message-${messageCount.current}`, text });
  }

  function show() {
    setOpen(true);
    setFocusTarget({ kind: "title" });
  }

  function close() {
    setOpen(false);
    setHeld([]);
    bell.current?.focus({ preventScroll: true });
  }

  function leave(event: FocusEvent<HTMLDivElement>) {
    if (
      event.relatedTarget &&
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      setOpen(false);
      setHeld([]);
    }
  }

  function openItem(item: Item) {
    if (!item.read) onRead(item.id);
    close();
    onOpenItem(item);
  }

  function dismiss(item: Item) {
    const index = items.findIndex((entry) => entry.id === item.id);
    setRemoved({ item, index, next: items[index + 1]?.id ?? null });
    onDismiss(item.id);
    announce(`${item.title} 알림을 지웠어요. 5초 안에 되돌릴 수 있어요.`);
    setFocusTarget({ kind: "undo" });
  }

  function undo() {
    if (!removed) return;
    const { item, index, next } = removed;
    const at = next
      ? items.findIndex((entry) => entry.id === next)
      : items.length;
    setRemoved(null);
    onUndoDismiss(item, at < 0 ? Math.min(index, items.length) : at);
    announce(`${item.title} 알림을 되돌렸어요.`);
    setFocusTarget({ kind: "row", id: item.id });
  }

  function readAll() {
    if (unread === 0) return;
    setHeld([]);
    onReadAll();
    announce(`알림 ${unread}개를 모두 읽음으로 바꿨어요.`);
  }

  function reveal() {
    const first = items.find((item) => heldIds.has(item.id));
    setHeld([]);
    scroller.current?.scrollTo({ top: 0 });
    if (first) setFocusTarget({ kind: "row", id: first.id });
  }

  return (
    <div ref={wrap} className="noti-center" onBlur={leave}>
      <button
        ref={bell}
        type="button"
        className="noti-bell"
        aria-label={bellLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${prefix}-panel`}
        onClick={() => (open ? close() : show())}
      >
        <Bell size={22} aria-hidden />
        {unread > 0 && (
          <span key={unread} className="noti-badge" aria-hidden="true">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <div
        ref={panel}
        id={`${prefix}-panel`}
        className="noti-panel"
        role="dialog"
        aria-labelledby={`${prefix}-title`}
        hidden={!open}
      >
        <div className="noti-head">
          <h2 ref={title} id={`${prefix}-title`} tabIndex={-1}>
            {label}
          </h2>
          <button
            type="button"
            className="noti-read-all"
            aria-disabled={unread === 0}
            onClick={readAll}
          >
            <CheckCheck size={16} aria-hidden />
            모두 읽음
          </button>
        </div>
        <NotificationTabs
          prefix={prefix}
          tab={tab}
          counts={counts}
          onChange={setTab}
        />
        <div
          className="noti-body"
          role="tabpanel"
          id={`${prefix}-list`}
          aria-labelledby={`${prefix}-tab-${tab}`}
        >
          {held.length > 0 && (
            <button type="button" className="noti-new" onClick={reveal}>
              <ArrowUp size={15} aria-hidden />
              {`새 알림 ${held.length}개`}
            </button>
          )}
          <div ref={scroller} className="noti-scroll">
            <NotificationList
              prefix={prefix}
              groups={groups}
              tab={tab}
              rows={rows}
              undoRef={undoButton}
              onOpen={openItem}
              onDismiss={dismiss}
              onUndo={undo}
            />
          </div>
        </div>
      </div>
      <div className="sr-only" role="status" aria-atomic="true">
        {message && <span key={message.key}>{message.text}</span>}
      </div>
    </div>
  );
}
