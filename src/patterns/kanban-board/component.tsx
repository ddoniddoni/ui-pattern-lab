"use client";

import { ChevronDown, GripVertical } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  arrange,
  countByColumn,
  isOverLimit,
  nextPlace,
  optionState,
  placeName,
  placeOf,
  type KanbanCard,
  type KanbanColumn,
  type Place,
} from "./kanban-move";
import "./kanban-board.css";

type Props<T extends KanbanCard> = {
  label: string;
  columns: readonly KanbanColumn[];
  cards: readonly T[];
  onMove: (cardId: string, columnId: string, index: number) => void;
  renderCard?: (card: T) => ReactNode;
};

type Box = { top: number; left: number; width: number; height: number };
type Lift = Box & { x: number; y: number };
type Move = {
  cardId: string;
  from: Place;
  to: Place;
  blocked: boolean;
  lift?: Lift;
};
type Pointer = {
  id: number;
  cardId: string;
  from: Place;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
  scrollLeft: number;
  scrollY: number;
  box: Box;
  dragging: boolean;
};
type Focus = { cardId: string; part: "handle" | "menu" };
type ButtonPointer = PointerEvent<HTMLButtonElement>;
type Actions = {
  press: (event: ButtonPointer, cardId: string) => void;
  follow: (event: ButtonPointer) => void;
  release: (event: ButtonPointer) => void;
  lose: (event: ButtonPointer) => void;
  cancel: () => void;
  toggle: (cardId: string) => void;
  navigate: (event: KeyboardEvent<HTMLButtonElement>) => void;
  toggleMenu: (cardId: string) => void;
  closeMenu: () => void;
  moveTo: (cardId: string, columnId: string) => void;
};

type CardMenu = {
  actions: Actions;
  columns: readonly KanbanColumn[];
  counts: ReadonlyMap<string, number>;
  open: boolean;
  menuRef?: Ref<HTMLDivElement>;
};

const cardSelector = "li[data-card-id]";
const keys = "Space ArrowUp ArrowDown ArrowLeft ArrowRight Home End Escape";

function cardElement(root: HTMLElement, cardId: string) {
  return root.querySelector<HTMLElement>(
    `li[data-card-id="${CSS.escape(cardId)}"]`,
  );
}

function snapshot(root: HTMLElement) {
  return new Map(
    Array.from(root.querySelectorAll<HTMLElement>(cardSelector), (item) => [
      item.dataset.cardId ?? "",
      item.getBoundingClientRect(),
    ]),
  );
}

// 바뀌기 전 좌표에서 출발해 새 자리로 미끄러지게 한다.
function slide(
  root: HTMLElement,
  previous: Map<string, DOMRect>,
  skip: string | null,
) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const item of root.querySelectorAll<HTMLElement>(cardSelector)) {
    const start = previous.get(item.dataset.cardId ?? "");
    if (!start || item.dataset.cardId === skip) continue;
    const end = item.getBoundingClientRect();
    const dx = start.left - end.left;
    const dy = start.top - end.top;
    if (Math.abs(dx) + Math.abs(dy) < 1) continue;
    item.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
      { duration: 200, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" },
    );
  }
}

function focusCard(root: HTMLElement, { cardId, part }: Focus) {
  const item = cardElement(root, cardId);
  const button = item?.querySelector<HTMLButtonElement>(
    part === "menu" ? ".kanban-menu-button" : ".kanban-handle",
  );
  if (!item || !button) return;
  if (document.activeElement !== button) button.focus({ preventScroll: true });
  item.scrollIntoView({ block: "nearest", inline: "nearest" });
}

function focusedCard() {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || !active.matches(".kanban-handle"))
    return undefined;
  return active.closest<HTMLElement>(cardSelector)?.dataset.cardId;
}

function nearestColumn(columns: HTMLElement[], x: number) {
  let best = columns[0];
  let gap = Infinity;
  for (const column of columns) {
    const rect = column.getBoundingClientRect();
    const distance = Math.max(rect.left - x, 0, x - rect.right);
    if (distance < gap) {
      best = column;
      gap = distance;
    }
  }
  return best;
}

// 포인터 아래의 열을 찾고, 그 열에서 위쪽에 있는 카드 수로 순서를 정한다.
function locate(root: HTMLElement, x: number, y: number, cardId: string) {
  const sections = root.querySelectorAll<HTMLElement>("[data-column-id]");
  const column = nearestColumn(Array.from(sections), x);
  const list = column.querySelector("ol");
  const top = list?.getBoundingClientRect().top ?? 0;
  // 빈칸이 밀어낸 만큼을 빼서 빈칸이 없을 때의 자리로 비교한다.
  const slot = column.querySelector<HTMLElement>(".kanban-slot");
  const gap = list ? parseFloat(getComputedStyle(list).rowGap) || 0 : 0;
  const pushed = slot ? slot.offsetHeight + gap : 0;
  let index = 0;
  for (const item of column.querySelectorAll<HTMLElement>(cardSelector)) {
    // 움직이는 중인 좌표 대신 배치 좌표로 비교해 자리가 흔들리지 않게 한다.
    const shift = slot && slot.offsetTop < item.offsetTop ? pushed : 0;
    const middle = top + item.offsetTop - shift + item.offsetHeight / 2;
    if (item.dataset.cardId !== cardId && middle < y) index += 1;
  }
  return { columnId: column.dataset.columnId ?? "", index };
}

function liftOf(active: Pointer, root: HTMLElement): Lift {
  return {
    ...active.box,
    x: active.clientX - active.startX + root.scrollLeft - active.scrollLeft,
    y: active.clientY - active.startY + window.scrollY - active.scrollY,
  };
}

// 보드 양쪽 끝 가까이에서는 가까울수록 빠르게 가로로 넘긴다.
function edgeSpeed(x: number, rect: DOMRect) {
  const edge = Math.min(56, rect.width / 5);
  const before = (rect.left + edge - x) / edge;
  const after = (x - rect.right + edge) / edge;
  if (before > 0) return -Math.ceil(Math.min(1, before) * 14);
  if (after > 0) return Math.ceil(Math.min(1, after) * 14);
  return 0;
}

function startPointer(
  event: ButtonPointer,
  item: HTMLElement,
  root: HTMLElement,
  from: Place,
  cardId: string,
): Pointer {
  return {
    id: event.pointerId,
    cardId,
    from,
    startX: event.clientX,
    startY: event.clientY,
    clientX: event.clientX,
    clientY: event.clientY,
    scrollLeft: root.scrollLeft,
    scrollY: window.scrollY,
    box: {
      top: item.offsetTop,
      left: item.offsetLeft,
      width: item.offsetWidth,
      height: item.offsetHeight,
    },
    dragging: false,
  };
}

function MoveMenu({
  card,
  columns,
  counts,
  open,
  menuRef,
  actions,
}: CardMenu & { card: KanbanCard }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);

  function closeOnEscape(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    actions.closeMenu();
    trigger.current?.focus();
  }

  return (
    <div className="kanban-menu-wrap" ref={menuRef}>
      <button
        ref={trigger}
        type="button"
        className="kanban-menu-button"
        aria-label={`${card.title} 옮기기`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => actions.toggleMenu(card.id)}
        onKeyDown={closeOnEscape}
      >
        옮기기
        <ChevronDown size={15} aria-hidden />
      </button>
      <ul
        id={id}
        className="kanban-menu"
        aria-label={`${card.title} 옮길 열`}
        hidden={!open}
      >
        {columns.map((column) => {
          const state = optionState(column, card.columnId, counts);
          return (
            <li key={column.id}>
              <button
                type="button"
                disabled={state !== ""}
                aria-label={
                  state ? `${column.title} 열, ${state}` : `${column.title} 열`
                }
                onClick={() => actions.moveTo(card.id, column.id)}
                onKeyDown={closeOnEscape}
              >
                <span>{column.title}</span>
                {state ? <small>{state}</small> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function BoardCard({
  card,
  children,
  help,
  held,
  blocked,
  lift,
  menu,
}: {
  card: KanbanCard;
  children: ReactNode;
  help: string;
  held: boolean;
  blocked: boolean;
  lift?: Lift;
  menu: CardMenu;
}) {
  const { actions } = menu;
  const style: CSSProperties | undefined = lift && {
    position: "absolute",
    top: lift.top,
    left: lift.left,
    width: lift.width,
    transform: `translate(${lift.x}px, ${lift.y}px)`,
  };
  return (
    <li
      className="kanban-card"
      data-card-id={card.id}
      data-held={held}
      data-blocked={held && blocked}
      data-lifted={!!lift}
      style={style}
    >
      <div className="kanban-card-body">{children}</div>
      <button
        type="button"
        className="kanban-handle"
        aria-label={`${card.title} 끌어서 옮기기`}
        aria-describedby={help}
        aria-pressed={held}
        aria-keyshortcuts={keys}
        onPointerDown={(event) => actions.press(event, card.id)}
        onPointerMove={actions.follow}
        onPointerUp={actions.release}
        onPointerCancel={actions.cancel}
        onLostPointerCapture={actions.lose}
        onContextMenu={(event) => event.preventDefault()}
        onClick={(event) => {
          // 키보드와 화면 읽기 도구의 누르기만 들기와 놓기로 쓴다.
          if (!event.detail) actions.toggle(card.id);
        }}
        onKeyDown={actions.navigate}
      >
        <GripVertical size={20} aria-hidden />
      </button>
      <MoveMenu card={card} {...menu} />
    </li>
  );
}

function BoardColumn({
  column,
  count,
  headingId,
  blocked,
  source,
  children,
}: {
  column: KanbanColumn;
  count: number;
  headingId: string;
  blocked: boolean;
  source: boolean;
  children: ReactNode;
}) {
  const full = column.limit !== undefined && count >= column.limit;
  return (
    <section
      className="kanban-column"
      data-column-id={column.id}
      data-blocked={blocked}
      data-source={source}
    >
      <header className="kanban-column-head">
        <h3 id={headingId}>{column.title}</h3>
        <span className="kanban-count" data-full={full}>
          <span aria-hidden>
            {column.limit === undefined ? count : `${count}/${column.limit}`}
          </span>
          <span className="kanban-sr">{`카드 ${count}개`}</span>
        </span>
      </header>
      {column.limit === undefined ? null : (
        <p className="kanban-limit" data-full={full}>
          {full ? `최대 ${column.limit}개, 가득 참` : `최대 ${column.limit}개`}
        </p>
      )}
      <ol aria-labelledby={headingId}>{children}</ol>
    </section>
  );
}

function Slot({ height, limit }: { height: number; limit?: number }) {
  return (
    <li
      className="kanban-slot"
      aria-hidden
      data-blocked={limit !== undefined}
      style={{ height }}
    >
      {limit === undefined ? null : `${limit}개까지만 둘 수 있어요`}
    </li>
  );
}

export function KanbanBoard<T extends KanbanCard>({
  label,
  columns,
  cards,
  onMove,
  renderCard,
}: Props<T>) {
  const board = useRef<HTMLDivElement>(null);
  const menuRoot = useRef<HTMLDivElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const live = useRef<Move | null>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);
  const focusAfter = useRef<Focus | null>(null);
  const [move, setMove] = useState<Move | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const id = useId();
  const columnById = new Map(columns.map((column) => [column.id, column]));
  const titleById = new Map(cards.map((card) => [card.id, card.title]));
  const counts = countByColumn(cards);
  const groups = arrange(
    columns,
    cards,
    move && { cardId: move.cardId, to: move.to, lifted: !!move.lift },
  );
  const dragging = !!move?.lift;

  function track(next: Move | null) {
    live.current = next;
    setMove(next);
  }

  function remember() {
    if (board.current) before.current = snapshot(board.current);
  }

  function where(place: Place) {
    const column = columnById.get(place.columnId);
    return column ? placeName(column, place.index) : "";
  }

  function refusal(columnId: string) {
    const column = columnById.get(columnId);
    return `${column?.title} 열은 ${column?.limit}개까지라 놓을 수 없어요.`;
  }

  function settle(cardId: string, refocus: boolean) {
    remember();
    pointer.current = null;
    focusAfter.current = refocus ? { cardId, part: "handle" } : null;
    track(null);
  }

  function retarget(current: Move, to: Place, lift?: Lift) {
    const column = columnById.get(to.columnId);
    const blocked = isOverLimit(column, counts, current.from.columnId);
    const moved =
      to.columnId !== current.to.columnId || to.index !== current.to.index;
    if (moved) {
      remember();
      setMessage(blocked ? refusal(to.columnId) : where(to));
    }
    const next = { ...current, to, blocked, lift };
    track(next);
    return next;
  }

  function lifted(cardId: string, from: Place): Move {
    setMenuFor(null);
    setMessage(`${titleById.get(cardId)} 카드를 들었어요. ${where(from)}`);
    return { cardId, from, to: from, blocked: false };
  }

  function drop(current: Move) {
    const { cardId, from, to } = current;
    const title = titleById.get(cardId);
    settle(cardId, true);
    if (current.blocked) {
      setMessage(`${refusal(to.columnId)} 원래 자리로 돌려 놓았어요.`);
      return;
    }
    if (from.columnId === to.columnId && from.index === to.index) {
      setMessage(`${title} 카드를 ${where(from)}에 그대로 두었어요.`);
      return;
    }
    onMove(cardId, to.columnId, to.index);
    setMessage(`${title} 카드를 ${where(to)}에 놓았어요.`);
  }

  function cancel(refocus: boolean) {
    const current = live.current;
    pointer.current = null;
    if (!current) return;
    const title = titleById.get(current.cardId);
    settle(current.cardId, refocus);
    setMessage(
      `옮기기를 취소했어요. ${title} 카드는 ${where(current.from)}에 있어요.`,
    );
  }

  function toggle(cardId: string) {
    const current = live.current;
    if (pointer.current) return;
    if (current?.cardId === cardId) drop(current);
    else if (!current) {
      const from = placeOf(cards, cardId);
      if (from) track(lifted(cardId, from));
    }
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      if (!live.current && !pointer.current) return;
      event.preventDefault();
      cancel(true);
      return;
    }
    if (event.key === "Enter" && event.repeat) event.preventDefault();
    const current = live.current;
    if (!current || current.lift || pointer.current) return;
    const to = nextPlace(event.key, current.to, columns, cards, current.cardId);
    if (!to) return;
    event.preventDefault();
    retarget(current, to);
  }

  function drag(x: number, y: number) {
    const active = pointer.current;
    const root = board.current;
    if (!active || !root) return null;
    active.clientX = x;
    active.clientY = y;
    const far = Math.hypot(x - active.startX, y - active.startY) >= 5;
    if (!active.dragging && !far) return null;
    active.dragging = true;
    const current = live.current ?? lifted(active.cardId, active.from);
    const to = locate(root, x, y, active.cardId);
    return retarget(current, to, liftOf(active, root));
  }

  function press(event: ButtonPointer, cardId: string) {
    const root = board.current;
    const item = event.currentTarget.closest<HTMLElement>(cardSelector);
    const from = placeOf(cards, cardId);
    if (!event.isPrimary || event.button !== 0 || pointer.current) return;
    if (!root || !item || !from) return;
    // 키보드로 들고 있던 카드가 있으면 먼저 원래 자리로 돌린다.
    if (live.current) {
      cancel(true);
      return;
    }
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    for (const card of root.querySelectorAll<HTMLElement>(cardSelector))
      for (const animation of card.getAnimations()) animation.cancel();
    pointer.current = startPointer(event, item, root, from, cardId);
  }

  function release(event: ButtonPointer) {
    if (pointer.current?.id !== event.pointerId) return;
    const change = drag(event.clientX, event.clientY);
    if (change) drop(change);
    else pointer.current = null;
  }

  function moveTo(cardId: string, columnId: string) {
    const column = columnById.get(columnId);
    const from = placeOf(cards, cardId);
    if (!column || !from || optionState(column, from.columnId, counts)) return;
    const index = counts.get(columnId) ?? 0;
    setMenuFor(null);
    remember();
    focusAfter.current = { cardId, part: "menu" };
    onMove(cardId, columnId, index);
    setMessage(
      `${titleById.get(cardId)} 카드를 ${placeName(column, index)}로 옮겼어요.`,
    );
  }

  // 들고 있는 손잡이에서 포커스가 떠나면 원래 자리로 돌린다. 카드가 다른 열로
  // 옮겨지며 다시 그려지는 순간은 포커스를 되돌린 뒤에 확인한다.
  function leave() {
    if (!live.current) return;
    requestAnimationFrame(() => {
      const current = live.current;
      if (current && focusedCard() !== current.cardId) cancel(false);
    });
  }

  const actions: Actions = {
    press,
    follow: (event) => {
      if (pointer.current?.id === event.pointerId)
        drag(event.clientX, event.clientY);
    },
    release,
    lose: (event) => {
      if (pointer.current?.id === event.pointerId) cancel(true);
    },
    cancel: () => cancel(true),
    toggle,
    navigate,
    toggleMenu: (cardId) =>
      setMenuFor((current) => (current === cardId ? null : cardId)),
    closeMenu: () => setMenuFor(null),
    moveTo,
  };

  useLayoutEffect(() => {
    const root = board.current;
    if (!root) return;
    const held: Focus | null =
      move && !move.lift ? { cardId: move.cardId, part: "handle" } : null;
    const target = focusAfter.current ?? held;
    focusAfter.current = null;
    if (target) focusCard(root, target);
    const previous = before.current;
    before.current = null;
    if (previous) slide(root, previous, move?.lift ? move.cardId : null);
  }, [cards, move]);

  const abandon = useEffectEvent(() => cancel(false));
  useEffect(() => {
    window.addEventListener("blur", abandon);
    return () => window.removeEventListener("blur", abandon);
  }, []);

  const scrollAtEdge = useEffectEvent(() => {
    const root = board.current;
    const active = pointer.current;
    if (!root || !active?.dragging) return;
    const speed = edgeSpeed(active.clientX, root.getBoundingClientRect());
    if (speed) root.scrollBy({ left: speed });
  });
  const syncScroll = useEffectEvent(() => {
    const active = pointer.current;
    if (active?.dragging) drag(active.clientX, active.clientY);
  });
  useEffect(() => {
    if (!dragging) return;
    let frame: number;
    function tick() {
      scrollAtEdge();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("scroll", syncScroll, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", syncScroll, true);
    };
  }, [dragging]);

  useEffect(() => {
    if (!menuFor) return;
    function outside(event: globalThis.PointerEvent) {
      if (
        event.target instanceof Node &&
        !menuRoot.current?.contains(event.target)
      )
        setMenuFor(null);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [menuFor]);

  return (
    <div className="kanban">
      <p id={`${id}-help`} className="kanban-help">
        손잡이를 끌어 옮기거나, 손잡이에서 Space로 들고 방향키로 자리를 고른 뒤
        Space로 놓으세요. Esc를 누르면 원래 자리로 돌아가요.
      </p>
      <div
        ref={board}
        className="kanban-board"
        role="group"
        aria-label={label}
        data-dragging={dragging}
        onBlur={leave}
      >
        {columns.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            count={counts.get(column.id) ?? 0}
            headingId={`${id}-${column.id}`}
            blocked={!!move?.blocked && move.to.columnId === column.id}
            source={dragging && move?.from.columnId === column.id}
          >
            {groups.get(column.id)?.map((entry) =>
              entry.kind === "slot" ? (
                <Slot
                  key={`slot-${column.id}-${move?.to.index}`}
                  height={move?.lift?.height ?? 72}
                  limit={move?.blocked ? column.limit : undefined}
                />
              ) : (
                <BoardCard
                  key={entry.card.id}
                  card={entry.card}
                  help={`${id}-help`}
                  held={move?.cardId === entry.card.id}
                  blocked={!!move?.blocked}
                  lift={move?.cardId === entry.card.id ? move.lift : undefined}
                  menu={{
                    actions,
                    columns,
                    counts,
                    open: menuFor === entry.card.id,
                    menuRef: menuFor === entry.card.id ? menuRoot : undefined,
                  }}
                >
                  {renderCard ? (
                    renderCard(entry.card)
                  ) : (
                    <strong>{entry.card.title}</strong>
                  )}
                </BoardCard>
              ),
            )}
          </BoardColumn>
        ))}
      </div>
      <p className="kanban-status" role="status">
        {message}
      </p>
    </div>
  );
}
