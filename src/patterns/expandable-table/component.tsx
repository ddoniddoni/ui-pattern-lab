"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
} from "lucide-react";
import {
  Fragment,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import "./expandable-table.css";

export type ExpandableColumn<Row> = {
  key: string;
  label: string;
  render: (row: Row) => ReactNode;
  // 값을 주면 이 열을 정렬할 수 있다.
  sortValue?: (row: Row) => string | number;
  // 행 제목(th scope="row")으로 읽을 열. 카드 목록에서는 카드 제목이 된다.
  rowHeader?: boolean;
  align?: "start" | "end";
  // 표에서 고정할 열 너비. 비우면 남는 너비를 나눠 갖는다.
  width?: string;
};

export type TableSort = {
  key: string;
  direction: "ascending" | "descending";
};

type Props<Row> = {
  label: string;
  columns: readonly ExpandableColumn<Row>[];
  rows: readonly Row[];
  // 행 id는 문서 안의 id에도 쓰이므로 공백 없이 짓는다.
  getRowId: (row: Row) => string;
  // 펼침 버튼 이름의 앞부분. 예: "주문 2412"이면 "주문 2412 세부 보기"
  getRowLabel: (row: Row) => string;
  renderDetail: (row: Row) => ReactNode;
  expanded: readonly string[];
  onExpandedChange: (next: string[]) => void;
  sort: TableSort | null;
  onSortChange: (next: TableSort | null) => void;
  emptyText?: string;
};

type ViewProps<Row> = Pick<
  Props<Row>,
  "label" | "columns" | "getRowId" | "getRowLabel" | "renderDetail"
> & {
  rows: readonly Row[];
  emptyText: string;
  isOpen: (id: string) => boolean;
  detailId: (id: string) => string;
  onToggle: (id: string) => void;
};

// 컴포넌트 너비가 이보다 좁으면 표 대신 카드 목록으로 그린다.
const cardBelow = 640;

function compareValues(a: string | number, b: string | number) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "ko");
}

// 정렬은 받은 rows의 순서를 바탕으로 하며 값이 같으면 원래 순서를 지킨다.
function sortRows<Row>(
  rows: readonly Row[],
  columns: readonly ExpandableColumn<Row>[],
  sort: TableSort | null,
) {
  const value = columns.find((column) => column.key === sort?.key)?.sortValue;
  if (!sort || !value) return [...rows];
  const sign = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => compareValues(value(a), value(b)) * sign);
}

function nextSort(current: TableSort | null, key: string): TableSort {
  if (current?.key !== key) return { key, direction: "ascending" };
  return {
    key,
    direction: current.direction === "ascending" ? "descending" : "ascending",
  };
}

function directionText(direction: TableSort["direction"]) {
  return direction === "ascending" ? "오름차순" : "내림차순";
}

const sortIcons = {
  ascending: ArrowUp,
  descending: ArrowDown,
  none: ArrowUpDown,
};

function parseSort(value: string): TableSort | null {
  const split = value.lastIndexOf(":");
  if (split < 0) return null;
  const direction = value.slice(split + 1);
  if (direction !== "ascending" && direction !== "descending") return null;
  return { key: value.slice(0, split), direction };
}

function sortMessage<Row>(
  next: TableSort | null,
  columns: readonly ExpandableColumn<Row>[],
) {
  if (!next) return "처음 순서로 되돌렸어요.";
  const column = columns.find((item) => item.key === next.key);
  const name = column?.label ?? next.key;
  return `${name} ${directionText(next.direction)}으로 정렬했어요.`;
}

// 표와 카드 목록이 바뀔 때 포커스를 옮길 자리. 펼침 버튼은 같은 행으로,
// 정렬 머리 칸과 정렬 선택은 서로에게로 옮긴다.
function focusKey(active: Element) {
  if (!(active instanceof HTMLElement)) return null;
  if (active.dataset.toggle !== undefined) {
    return `[data-toggle="${CSS.escape(active.dataset.toggle)}"]`;
  }
  if (active.dataset.sortControl !== undefined) return "sort";
  return null;
}

function focusTarget(root: HTMLElement, key: string) {
  if (key !== "sort") return root.querySelector<HTMLElement>(key);
  return (
    root.querySelector<HTMLElement>("[data-sort-control][data-active]") ??
    root.querySelector<HTMLElement>("[data-sort-control]")
  );
}

function ToggleButton({
  rowId,
  label,
  open,
  controls,
  wide,
  onToggle,
}: {
  rowId: string;
  label: string;
  open: boolean;
  controls: string;
  wide?: boolean;
  onToggle: (id: string) => void;
}) {
  // 이름은 펼침 상태와 상관없이 같고, 상태는 aria-expanded로 전한다.
  return (
    <button
      type="button"
      className="xtable-toggle"
      data-toggle={rowId}
      data-wide={wide || undefined}
      aria-expanded={open}
      aria-controls={open ? controls : undefined}
      aria-label={`${label} 세부 보기`}
      onClick={() => onToggle(rowId)}
    >
      <ChevronDown
        className="xtable-chevron"
        size={18}
        strokeWidth={2.2}
        aria-hidden
      />
      {wide && <span>세부 보기</span>}
    </button>
  );
}

function SortHeader<Row>({
  column,
  sort,
  onSort,
}: {
  column: ExpandableColumn<Row>;
  sort: TableSort | null;
  onSort: (next: TableSort) => void;
}) {
  if (!column.sortValue) {
    return (
      <th scope="col" data-align={column.align}>
        <span className="xtable-head-text">{column.label}</span>
      </th>
    );
  }
  const direction = sort?.key === column.key ? sort.direction : undefined;
  const Icon = sortIcons[direction ?? "none"];
  return (
    <th scope="col" data-align={column.align} aria-sort={direction}>
      <button
        type="button"
        className="xtable-sort"
        data-sort-control
        data-active={direction ? true : undefined}
        onClick={() => onSort(nextSort(sort, column.key))}
      >
        {column.label}
        <Icon size={15} strokeWidth={2.2} aria-hidden />
      </button>
    </th>
  );
}

function SortSelect<Row>({
  columns,
  sort,
  onSort,
}: {
  columns: readonly ExpandableColumn<Row>[];
  sort: TableSort | null;
  onSort: (next: TableSort | null) => void;
}) {
  const sortable = columns.filter((column) => column.sortValue);
  if (!sortable.length) return null;
  return (
    <label className="xtable-sort-select">
      <span>정렬</span>
      <select
        data-sort-control
        value={sort ? `${sort.key}:${sort.direction}` : ""}
        onChange={(event) => onSort(parseSort(event.target.value))}
      >
        <option value="">처음 순서</option>
        {sortable.map((column) => (
          <Fragment key={column.key}>
            <option value={`${column.key}:ascending`}>
              {column.label} 오름차순
            </option>
            <option value={`${column.key}:descending`}>
              {column.label} 내림차순
            </option>
          </Fragment>
        ))}
      </select>
    </label>
  );
}

function BodyCell<Row>({
  column,
  row,
}: {
  column: ExpandableColumn<Row>;
  row: Row;
}) {
  if (column.rowHeader) {
    return (
      <th scope="row" data-align={column.align}>
        {column.render(row)}
      </th>
    );
  }
  return <td data-align={column.align}>{column.render(row)}</td>;
}

function TableView<Row>({
  label,
  columns,
  rows,
  emptyText,
  getRowId,
  getRowLabel,
  renderDetail,
  isOpen,
  detailId,
  onToggle,
  sort,
  onSort,
}: ViewProps<Row> & {
  sort: TableSort | null;
  onSort: (next: TableSort) => void;
}) {
  const span = columns.length + 1;
  return (
    <div className="xtable-frame">
      {/* 고정 배치라 펼친 내용이 길어도 그 행만 높아지고 열 너비는 같다. */}
      <table className="xtable-table">
        <caption className="xtable-sr">{label}</caption>
        <colgroup>
          <col className="xtable-col-toggle" />
          {columns.map((column) => (
            <col
              key={column.key}
              style={column.width ? { width: column.width } : undefined}
            />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">
              <span className="xtable-sr">세부</span>
            </th>
            {columns.map((column) => (
              <SortHeader
                key={column.key}
                column={column}
                sort={sort}
                onSort={onSort}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const id = getRowId(row);
            const open = isOpen(id);
            return (
              <Fragment key={id}>
                <tr data-row={id} data-open={open || undefined}>
                  <td className="xtable-toggle-cell">
                    <ToggleButton
                      rowId={id}
                      label={getRowLabel(row)}
                      open={open}
                      controls={detailId(id)}
                      onToggle={onToggle}
                    />
                  </td>
                  {columns.map((column) => (
                    <BodyCell key={column.key} column={column} row={row} />
                  ))}
                </tr>
                {open && (
                  <tr
                    id={detailId(id)}
                    className="xtable-detail"
                    data-detail={id}
                  >
                    <td colSpan={span}>
                      <div className="xtable-detail-body">
                        {renderDetail(row)}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
          {!rows.length && (
            <tr>
              <td colSpan={span} className="xtable-empty">
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function CardView<Row>({
  label,
  columns,
  rows,
  emptyText,
  getRowId,
  getRowLabel,
  renderDetail,
  isOpen,
  detailId,
  onToggle,
}: ViewProps<Row>) {
  if (!rows.length) return <p className="xtable-empty">{emptyText}</p>;
  return (
    <ul className="xtable-cards" aria-label={label}>
      {rows.map((row) => {
        const id = getRowId(row);
        const open = isOpen(id);
        return (
          <li
            key={id}
            className="xtable-card"
            data-row={id}
            data-open={open || undefined}
          >
            <dl className="xtable-fields">
              {columns.map((column) => (
                <div
                  key={column.key}
                  className="xtable-field"
                  data-head={column.rowHeader || undefined}
                >
                  <dt>{column.label}</dt>
                  <dd data-align={column.align}>{column.render(row)}</dd>
                </div>
              ))}
            </dl>
            <ToggleButton
              rowId={id}
              label={getRowLabel(row)}
              open={open}
              controls={detailId(id)}
              wide
              onToggle={onToggle}
            />
            {open && (
              <div
                id={detailId(id)}
                className="xtable-detail-body"
                data-detail={id}
              >
                {renderDetail(row)}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ExpandableTable<Row>({
  label,
  columns,
  rows,
  getRowId,
  getRowLabel,
  renderDetail,
  expanded,
  onExpandedChange,
  sort,
  onSortChange,
  emptyText = "보여 줄 행이 없어요.",
}: Props<Row>) {
  const baseId = useId();
  const root = useRef<HTMLDivElement>(null);
  // 배치가 바뀌기 직전에 포커스가 있던 컨트롤을 다시 찾을 열쇠.
  const refocus = useRef<string | null>(null);
  const [cards, setCards] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const open = new Set(expanded);
  const rowIds = rows.map(getRowId);
  const openCount = rowIds.filter((id) => open.has(id)).length;
  const allOpen = rows.length > 0 && openCount === rows.length;
  const ordered = sortRows(rows, columns, sort);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    let current = false;
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width < cardBelow;
      if (next === current) return;
      current = next;
      // 표와 카드는 서로 다른 버튼을 그리므로 포커스가 있던 자리를 기억해 둔다.
      const active = document.activeElement;
      if (active && element.contains(active)) {
        refocus.current = focusKey(active);
      }
      setCards(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const key = refocus.current;
    refocus.current = null;
    if (key === null || !root.current) return;
    focusTarget(root.current, key)?.focus();
  }, [cards]);

  function toggle(id: string) {
    onExpandedChange(
      open.has(id) ? expanded.filter((item) => item !== id) : [...expanded, id],
    );
  }

  function expandAll() {
    if (allOpen) return;
    onExpandedChange([...new Set([...expanded, ...rowIds])]);
    setAnnouncement(`${rows.length}건을 모두 펼쳤어요.`);
  }

  function collapseAll() {
    if (!openCount) return;
    const shown = new Set(rowIds);
    onExpandedChange(expanded.filter((id) => !shown.has(id)));
    setAnnouncement("모두 접었어요.");
  }

  function changeSort(next: TableSort | null) {
    onSortChange(next);
    setAnnouncement(sortMessage(next, columns));
  }

  const view: ViewProps<Row> = {
    label,
    columns,
    rows: ordered,
    emptyText,
    getRowId,
    getRowLabel,
    renderDetail,
    isOpen: (id) => open.has(id),
    detailId: (id) => `${baseId}-detail-${id}`,
    onToggle: toggle,
  };

  return (
    <div
      ref={root}
      className="expandable-table"
      data-layout={cards ? "cards" : "table"}
    >
      <div className="xtable-toolbar">
        <p className="xtable-count">
          {rows.length}건 중 {openCount}건 펼침
        </p>
        <div className="xtable-actions">
          <button
            type="button"
            className="xtable-action"
            aria-disabled={allOpen || !rows.length || undefined}
            onClick={expandAll}
          >
            <ChevronsUpDown size={17} strokeWidth={2.2} aria-hidden />
            모두 펼치기
          </button>
          <button
            type="button"
            className="xtable-action"
            aria-disabled={!openCount || undefined}
            onClick={collapseAll}
          >
            <ChevronsDownUp size={17} strokeWidth={2.2} aria-hidden />
            모두 접기
          </button>
        </div>
        {cards && (
          <SortSelect columns={columns} sort={sort} onSort={changeSort} />
        )}
      </div>
      {cards ? (
        <CardView {...view} />
      ) : (
        <TableView {...view} sort={sort} onSort={changeSort} />
      )}
      <p className="xtable-sr" role="status">
        {announcement}
      </p>
    </div>
  );
}
