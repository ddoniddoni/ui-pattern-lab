export type KanbanColumn = { id: string; title: string; limit?: number };
export type KanbanCard = { id: string; columnId: string; title: string };
export type Place = { columnId: string; index: number };
export type Entry<T> = { kind: "card"; card: T } | { kind: "slot" };

type Preview = { cardId: string; to: Place; lifted: boolean };

export function countByColumn(cards: readonly KanbanCard[]) {
  const counts = new Map<string, number>();
  for (const card of cards)
    counts.set(card.columnId, (counts.get(card.columnId) ?? 0) + 1);
  return counts;
}

export function placeOf(
  cards: readonly KanbanCard[],
  cardId: string,
): Place | null {
  const card = cards.find((item) => item.id === cardId);
  if (!card) return null;
  const siblings = cards.filter((item) => item.columnId === card.columnId);
  return { columnId: card.columnId, index: siblings.indexOf(card) };
}

function insertionPoint<T>(
  rest: readonly T[],
  siblings: readonly T[],
  index: number,
) {
  if (index < siblings.length) return rest.indexOf(siblings[index]);
  const last = siblings.at(-1);
  return last ? rest.indexOf(last) + 1 : rest.length;
}

// index는 옮길 카드를 뺀 뒤 대상 열 안에서의 순서다.
export function moveCard<T extends KanbanCard>(
  cards: readonly T[],
  cardId: string,
  columnId: string,
  index: number,
): T[] {
  const card = cards.find((item) => item.id === cardId);
  if (!card) return [...cards];
  const rest = cards.filter((item) => item !== card);
  const siblings = rest.filter((item) => item.columnId === columnId);
  rest.splice(insertionPoint(rest, siblings, index), 0, { ...card, columnId });
  return rest;
}

function insertSlot<T extends KanbanCard>(
  groups: Map<string, Entry<T>[]>,
  { cardId, to }: Preview,
) {
  const entries = groups.get(to.columnId);
  if (!entries) return;
  // 빈자리 순서는 끌고 있는 카드를 뺀 순서로 센다.
  let seen = 0;
  let at = entries.length;
  for (const [position, entry] of entries.entries()) {
    if (entry.kind === "card" && entry.card.id === cardId) continue;
    if (seen === to.index) {
      at = position;
      break;
    }
    seen += 1;
  }
  entries.splice(at, 0, { kind: "slot" });
}

// 키보드로 옮길 때는 카드 자체를 새 자리에 보여 준다. 끄는 동안에는 원래 카드를
// 제자리에 두고, 놓일 자리에 빈칸을 끼운다.
export function arrange<T extends KanbanCard>(
  columns: readonly KanbanColumn[],
  cards: readonly T[],
  preview: Preview | null,
) {
  const shown =
    preview && !preview.lifted
      ? moveCard(cards, preview.cardId, preview.to.columnId, preview.to.index)
      : cards;
  const groups = new Map<string, Entry<T>[]>(
    columns.map((column) => [column.id, []]),
  );
  for (const card of shown)
    groups.get(card.columnId)?.push({ kind: "card", card });
  if (preview?.lifted) insertSlot(groups, preview);
  return groups;
}

export function isOverLimit(
  column: KanbanColumn | undefined,
  counts: ReadonlyMap<string, number>,
  fromColumnId: string,
) {
  if (!column || column.limit === undefined || column.id === fromColumnId)
    return false;
  return (counts.get(column.id) ?? 0) >= column.limit;
}

export function optionState(
  column: KanbanColumn,
  currentColumnId: string,
  counts: ReadonlyMap<string, number>,
) {
  if (column.id === currentColumnId) return "지금 열";
  return isOverLimit(column, counts, currentColumnId) ? "가득 참" : "";
}

export function placeName(column: KanbanColumn, index: number) {
  return `${column.title} 열 ${index + 1}번째`;
}

function slotsIn(
  cards: readonly KanbanCard[],
  columnId: string,
  cardId: string,
) {
  let count = 0;
  for (const card of cards)
    if (card.columnId === columnId && card.id !== cardId) count += 1;
  return count;
}

const columnSteps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

// 들고 있는 카드가 방향키와 Home, End로 갈 다음 자리. 다른 키면 null이다.
export function nextPlace(
  key: string,
  to: Place,
  columns: readonly KanbanColumn[],
  cards: readonly KanbanCard[],
  cardId: string,
): Place | null {
  if (Object.hasOwn(columnSteps, key)) {
    const at = columns.findIndex((column) => column.id === to.columnId);
    const column = columns[at + columnSteps[key]];
    if (!column) return to;
    const last = slotsIn(cards, column.id, cardId);
    return { columnId: column.id, index: Math.min(to.index, last) };
  }
  const last = slotsIn(cards, to.columnId, cardId);
  const rows: Record<string, number> = {
    ArrowUp: to.index - 1,
    ArrowDown: to.index + 1,
    Home: 0,
    End: last,
  };
  if (!Object.hasOwn(rows, key)) return null;
  const index = Math.max(0, Math.min(last, rows[key]));
  return { columnId: to.columnId, index };
}
