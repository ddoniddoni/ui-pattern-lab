"use client";

import {
  Check,
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  Minus,
} from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import "./tree-view.css";

export type TreeNode = {
  id: string;
  label: string;
  // 이름 옆에 작게 보이는 보조 정보. 용량이나 파일 수를 넣는다.
  detail?: string;
  // children이 있으면 폴더, 없으면 파일로 그린다. 빈 폴더는 빈 배열로 둔다.
  children?: readonly TreeNode[];
};

type Props = {
  label: string;
  nodes: readonly TreeNode[];
  expanded: readonly string[];
  onExpandedChange: (expanded: string[]) => void;
  selected?: readonly string[];
  onSelectedChange?: (selected: string[]) => void;
  selectable?: boolean;
};

type Row = { node: TreeNode; parent?: string };
type CheckState = "true" | "false" | "mixed";

const initials = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";

// 영문은 대소문자 없이, 한글은 첫 글자나 첫 글자의 초성이 같으면 맞는 것으로 본다.
function startsWith(label: string, key: string) {
  const first = label.trim().charAt(0).toLocaleLowerCase();
  const typed = key.toLocaleLowerCase();
  if (first === typed) return true;
  const offset = first.charCodeAt(0) - 0xac00;
  if (offset < 0 || offset >= 11172) return false;
  return initials[Math.floor(offset / 588)] === typed;
}

function filesOf(node: TreeNode): string[] {
  return node.children ? node.children.flatMap(filesOf) : [node.id];
}

function visibleRows(
  nodes: readonly TreeNode[],
  open: ReadonlySet<string>,
  parent?: string,
): Row[] {
  return nodes.flatMap((node) => [
    { node, parent },
    ...(node.children && open.has(node.id)
      ? visibleRows(node.children, open, node.id)
      : []),
  ]);
}

function parentsOf(
  nodes: readonly TreeNode[],
  map = new Map<string, string>(),
) {
  for (const node of nodes) {
    for (const child of node.children ?? []) map.set(child.id, node.id);
    if (node.children) parentsOf(node.children, map);
  }
  return map;
}

export function TreeView({
  label,
  nodes,
  expanded,
  onExpandedChange,
  selected = [],
  onSelectedChange,
  selectable = false,
}: Props) {
  const id = useId();
  const items = useRef(new Map<string, HTMLLIElement>());
  const [focusedId, setFocusedId] = useState(nodes[0]?.id);
  const open = new Set(expanded);
  const chosen = new Set(selected);
  const rows = visibleRows(nodes, open);
  const shown = new Set(rows.map((row) => row.node.id));
  const parents = parentsOf(nodes);

  // 포커스를 받던 항목이 접힌 폴더 안으로 숨으면 보이는 가장 가까운 상위 폴더가 이어받는다.
  let activeId: string | undefined = focusedId;
  while (activeId !== undefined && !shown.has(activeId)) {
    activeId = parents.get(activeId);
  }
  activeId ??= rows[0]?.node.id;

  function checkState(node: TreeNode): CheckState {
    const files = filesOf(node);
    const count = files.filter((file) => chosen.has(file)).length;
    if (count === 0) return "false";
    return count === files.length ? "true" : "mixed";
  }

  function setOpen(nodeId: string, next: boolean) {
    onExpandedChange(
      next ? [...expanded, nodeId] : expanded.filter((item) => item !== nodeId),
    );
  }

  // 폴더를 고르면 하위 파일 전체를 함께 고르고, 모두 골라져 있으면 모두 뺀다.
  function toggleSelect(node: TreeNode) {
    if (!selectable) return;
    const files = filesOf(node);
    const all = files.length > 0 && files.every((file) => chosen.has(file));
    onSelectedChange?.(
      all
        ? selected.filter((item) => !files.includes(item))
        : [...selected, ...files.filter((file) => !chosen.has(file))],
    );
  }

  function moveTo(row: Row | undefined) {
    if (!row) return;
    setFocusedId(row.node.id);
    items.current.get(row.node.id)?.focus();
  }

  function typeAhead(key: string, from: number) {
    for (let step = 1; step <= rows.length; step += 1) {
      const row = rows[(from + step) % rows.length];
      if (startsWith(row.node.label, key)) return moveTo(row);
    }
  }

  function keyDown(
    event: KeyboardEvent<HTMLLIElement>,
    node: TreeNode,
    parent?: string,
  ) {
    // 하위 항목에서 올라온 키 입력은 그 항목이 처리한다.
    if (event.target !== event.currentTarget) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.nativeEvent.isComposing) return;
    const index = rows.findIndex((row) => row.node.id === node.id);
    const isOpen = Boolean(node.children) && open.has(node.id);
    switch (event.key) {
      case "ArrowDown":
        moveTo(rows[index + 1]);
        break;
      case "ArrowUp":
        moveTo(rows[index - 1]);
        break;
      case "Home":
        moveTo(rows[0]);
        break;
      case "End":
        moveTo(rows.at(-1));
        break;
      case "ArrowRight":
        if (node.children && !isOpen) setOpen(node.id, true);
        else if (rows[index + 1]?.parent === node.id) moveTo(rows[index + 1]);
        break;
      case "ArrowLeft":
        if (isOpen) setOpen(node.id, false);
        else moveTo(rows.find((row) => row.node.id === parent));
        break;
      case "Enter":
        if (node.children) setOpen(node.id, !isOpen);
        break;
      case " ":
        toggleSelect(node);
        break;
      default:
        if (event.key.length !== 1 || !event.key.trim()) return;
        typeAhead(event.key, index);
    }
    event.preventDefault();
  }

  function renderItems(
    list: readonly TreeNode[],
    level: number,
    parent?: string,
  ) {
    return list.map((node, index) => {
      const folder = Boolean(node.children);
      const isOpen = folder && open.has(node.id);
      const state = selectable ? checkState(node) : undefined;
      const labelId = `${id}-${node.id}`;
      return (
        <li
          key={node.id}
          ref={(element) => {
            if (element) items.current.set(node.id, element);
            else items.current.delete(node.id);
          }}
          // 여러 개를 고르는 트리라서 aria-selected 대신 aria-checked로 선택을 알린다.
          // eslint-disable-next-line jsx-a11y/role-has-required-aria-props
          role="treeitem"
          className="tree-item"
          tabIndex={node.id === activeId ? 0 : -1}
          aria-level={level}
          aria-setsize={list.length}
          aria-posinset={index + 1}
          aria-expanded={folder ? isOpen : undefined}
          aria-checked={state}
          aria-labelledby={labelId}
          aria-describedby={node.detail ? `${labelId}-detail` : undefined}
          data-kind={folder ? "folder" : "file"}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocusedId(node.id);
          }}
          onKeyDown={(event) => keyDown(event, node, parent)}
        >
          <div
            className="tree-row"
            style={{ "--tree-level": level } as CSSProperties}
            onClick={() => {
              if (folder) setOpen(node.id, !isOpen);
              else toggleSelect(node);
            }}
          >
            <span className="tree-toggle" aria-hidden>
              {folder && <ChevronRight size={16} strokeWidth={2.2} />}
            </span>
            {state && (
              <span
                className="tree-check"
                data-state={state}
                aria-hidden
                onClick={(event) => {
                  event.stopPropagation();
                  toggleSelect(node);
                }}
              >
                {state === "true" && <Check size={14} strokeWidth={3} />}
                {state === "mixed" && <Minus size={14} strokeWidth={3} />}
              </span>
            )}
            <span className="tree-icon" aria-hidden>
              {folder ? (
                isOpen ? (
                  <FolderOpen size={18} strokeWidth={2} />
                ) : (
                  <Folder size={18} strokeWidth={2} />
                )
              ) : (
                <FileText size={18} strokeWidth={2} />
              )}
            </span>
            <span className="tree-text">
              <span id={labelId} className="tree-name">
                {node.label}
              </span>
              {node.detail && (
                <span id={`${labelId}-detail`} className="tree-detail">
                  {node.detail}
                </span>
              )}
            </span>
          </div>
          {isOpen && node.children && (
            <ul role="group">
              {renderItems(node.children, level + 1, node.id)}
            </ul>
          )}
        </li>
      );
    });
  }

  return (
    <div className="tree-view">
      <p id={`${id}-label`} className="tree-view-label">
        {label}
      </p>
      <ul
        role="tree"
        aria-labelledby={`${id}-label`}
        aria-multiselectable={selectable || undefined}
      >
        {renderItems(nodes, 1)}
      </ul>
    </div>
  );
}
