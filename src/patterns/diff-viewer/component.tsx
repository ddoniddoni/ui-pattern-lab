"use client";

import {
  ChevronDown,
  ChevronUp,
  Columns2,
  Rows2,
  UnfoldVertical,
} from "lucide-react";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import {
  compareTexts,
  type DiffBlock,
  type DiffLine,
  type SplitRow,
} from "./diff";
import "./diff-viewer.css";

export type DiffMode = "split" | "unified";

type Labels = { before: string; after: string };

type Props = {
  label: string;
  before: string;
  after: string;
  labels: Labels;
  mode: DiffMode;
  onModeChange: (mode: DiffMode) => void;
  context?: number;
};

// 이보다 좁으면 두 열을 나란히 둘 자리가 없어 한 줄 보기로만 보여 준다.
const splitMinWidth = 640;

const modes = [
  { value: "split", label: "나란히", icon: Columns2 },
  { value: "unified", label: "한 줄", icon: Rows2 },
] as const;

function ModeSwitch({
  value,
  onChange,
}: {
  value: DiffMode;
  onChange: (mode: DiffMode) => void;
}) {
  const items = useRef<Array<HTMLButtonElement | null>>([]);

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = modes.length - 1;
    let next: number;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = index === last ? 0 : index + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = index === 0 ? last : index - 1;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = last;
    } else {
      return;
    }
    event.preventDefault();
    items.current[next]?.focus();
    if (modes[next].value !== value) onChange(modes[next].value);
  }

  return (
    <div role="radiogroup" aria-label="보기 방식" className="diff-modes">
      {modes.map((mode, index) => {
        const Icon = mode.icon;
        const checked = mode.value === value;
        return (
          <button
            key={mode.value}
            ref={(node) => {
              items.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className="diff-mode"
            onClick={() => {
              if (!checked) onChange(mode.value);
            }}
            onKeyDown={(event) => move(event, index)}
          >
            <Icon size={17} strokeWidth={2} aria-hidden />
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}

const lineNames = { add: "추가된 줄: ", del: "삭제된 줄: " } as const;
const wordNames = { add: "추가됨 ", del: "삭제됨 " } as const;
const signs = { same: "", add: "+", del: "−" } as const;

// 짝을 이룬 줄은 바뀐 낱말만, 짝이 없는 줄은 줄 전체를 ins나 del로 감싼다.
function LineBody({ line }: { line: DiffLine }) {
  if (line.kind === "same") return line.text;
  const kind = line.kind;
  const Mark = kind === "add" ? "ins" : "del";
  if (!line.parts) return <Mark className="diff-whole">{line.text}</Mark>;
  return line.parts.map((part) =>
    part.kind === "same" ? (
      <span key={part.start}>{part.text}</span>
    ) : (
      <span key={part.start}>
        <span className="diff-sr">{wordNames[kind]}</span>
        <Mark className="diff-word">{part.text}</Mark>
      </span>
    ),
  );
}

function LineText({ line }: { line: DiffLine }) {
  return (
    <div className="diff-line">
      <span className="diff-sign" aria-hidden>
        {signs[line.kind]}
      </span>
      <span className="diff-text">
        {line.kind !== "same" && (
          <span className="diff-sr">{lineNames[line.kind]}</span>
        )}
        <LineBody line={line} />
      </span>
    </div>
  );
}

// 줄 번호는 행의 머리 칸이라 화면 읽기 도구가 칸을 옮길 때 함께 읽는다.
function LineNumber({ line, value }: { line: DiffLine; value: number | null }) {
  if (value === null) return <td className="diff-no" data-kind={line.kind} />;
  return (
    <th scope="row" className="diff-no" data-kind={line.kind}>
      {value}
    </th>
  );
}

function UnifiedLine({ line }: { line: DiffLine }) {
  return (
    <tr>
      <LineNumber line={line} value={line.oldNo} />
      <LineNumber line={line} value={line.newNo} />
      <td className="diff-code" data-kind={line.kind}>
        <LineText line={line} />
      </td>
    </tr>
  );
}

function SplitSide({
  line,
  value,
}: {
  line: DiffLine | null;
  value: number | null;
}) {
  if (!line) {
    return (
      <>
        <td className="diff-no" data-empty />
        <td className="diff-code" data-empty />
      </>
    );
  }
  return (
    <>
      <LineNumber line={line} value={value} />
      <td className="diff-code" data-kind={line.kind}>
        <LineText line={line} />
      </td>
    </>
  );
}

function SplitLine({ row }: { row: SplitRow }) {
  return (
    <tr>
      <SplitSide line={row.left} value={row.left?.oldNo ?? null} />
      <SplitSide line={row.right} value={row.right?.newNo ?? null} />
    </tr>
  );
}

function sameRows(lines: readonly DiffLine[], mode: DiffMode) {
  return lines.map((line) =>
    mode === "unified" ? (
      <UnifiedLine key={line.oldNo} line={line} />
    ) : (
      <SplitLine
        key={line.oldNo}
        row={{ id: String(line.oldNo), left: line, right: line }}
      />
    ),
  );
}

function changeRows(
  block: Extract<DiffBlock, { type: "change" }>,
  mode: DiffMode,
) {
  if (mode === "split") {
    return block.split.map((row) => <SplitLine key={row.id} row={row} />);
  }
  return block.unified.map((line) => (
    <UnifiedLine key={`${line.kind}-${line.oldNo ?? line.newNo}`} line={line} />
  ));
}

function TableHead({ labels, mode }: { labels: Labels; mode: DiffMode }) {
  if (mode === "split") {
    return (
      <>
        <colgroup>
          <col className="diff-col-no" />
          <col />
        </colgroup>
        <colgroup>
          <col className="diff-col-no" />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="colgroup" colSpan={2}>
              {labels.before}
            </th>
            <th scope="colgroup" colSpan={2}>
              {labels.after}
            </th>
          </tr>
        </thead>
      </>
    );
  }
  return (
    <>
      <colgroup>
        <col className="diff-col-no" />
        <col className="diff-col-no" />
        <col />
      </colgroup>
      <thead>
        <tr>
          <th scope="col">{labels.before}</th>
          <th scope="col">{labels.after}</th>
          <th scope="col">내용</th>
        </tr>
      </thead>
    </>
  );
}

function useNarrow(root: RefObject<HTMLElement | null>) {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setNarrow(entry.contentRect.width < splitMinWidth);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [root]);
  return narrow;
}

// 묶음에 포커스를 준다. center를 주면 묶음을 화면 가운데로 옮기며, 부드러운
// 스크롤은 쓰지 않아 동작 줄이기 설정과 상관없이 바로 이동한다.
function focusBlock(
  table: HTMLTableElement | null,
  id: string,
  center: boolean,
) {
  const body = table?.querySelector<HTMLElement>(`[data-block="${id}"]`);
  if (!body) return;
  body.focus({ preventScroll: true });
  if (center) body.scrollIntoView({ block: "center" });
}

function ChangeNav({
  current,
  total,
  onMove,
}: {
  current: number | null;
  total: number;
  onMove: (step: 1 | -1) => void;
}) {
  const atStart = current === null || current <= 0;
  const atEnd = current !== null && current >= total - 1;
  return (
    <div className="diff-nav">
      <p className="diff-position" aria-live="polite">
        {current === null
          ? `바뀐 곳 ${total}곳`
          : `${total}곳 중 ${current + 1}번째`}
      </p>
      <button
        type="button"
        className="diff-step"
        disabled={total === 0 || atStart}
        onClick={() => onMove(-1)}
      >
        <ChevronUp size={18} strokeWidth={2} aria-hidden />
        이전 변경
      </button>
      <button
        type="button"
        className="diff-step"
        disabled={total === 0 || atEnd}
        onClick={() => onMove(1)}
      >
        <ChevronDown size={18} strokeWidth={2} aria-hidden />
        다음 변경
      </button>
    </div>
  );
}

export function DiffViewer({
  label,
  before,
  after,
  labels,
  mode,
  onModeChange,
  context = 3,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLTableElement>(null);
  const narrow = useNarrow(root);
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set());
  const [current, setCurrent] = useState<number | null>(null);
  const result = useMemo(
    () => compareTexts(before, after, context),
    [before, after, context],
  );
  const shown: DiffMode = narrow ? "unified" : mode;
  const columns = shown === "split" ? 4 : 3;

  function moveChange(step: 1 | -1) {
    const next = current === null ? 0 : current + step;
    if (next < 0 || next >= result.changes) return;
    setCurrent(next);
    focusBlock(table.current, `change-${next}`, true);
  }

  // 펼친 줄이 같은 tbody에 그려지므로 버튼이 사라지기 전에 묶음으로
  // 포커스를 옮긴다.
  function expand(id: string) {
    focusBlock(table.current, id, false);
    setOpened((prev) => new Set(prev).add(id));
  }

  function renderBlock(block: DiffBlock) {
    if (block.type === "change") {
      return (
        <tbody
          key={block.id}
          data-block={block.id}
          data-change=""
          data-current={current === block.index || undefined}
          tabIndex={-1}
        >
          {changeRows(block, shown)}
        </tbody>
      );
    }
    if (block.type === "same") {
      return <tbody key={block.id}>{sameRows(block.lines, shown)}</tbody>;
    }
    const open = opened.has(block.id);
    return (
      <tbody key={block.id} data-block={block.id} tabIndex={-1}>
        {open ? (
          sameRows(block.lines, shown)
        ) : (
          <tr className="diff-fold">
            <td colSpan={columns}>
              <button type="button" onClick={() => expand(block.id)}>
                <UnfoldVertical size={16} strokeWidth={2} aria-hidden />
                변경 없는 {block.lines.length}줄 펼치기
              </button>
            </td>
          </tr>
        )}
      </tbody>
    );
  }

  return (
    <div ref={root} className="diff-viewer" data-mode={shown}>
      <div className="diff-toolbar">
        <p className="diff-summary">
          추가 <b data-kind="add">{result.added}</b>줄, 삭제{" "}
          <b data-kind="del">{result.removed}</b>줄
        </p>
        {narrow ? (
          <p className="diff-narrow-note">좁은 화면에서는 한 줄로 보여요</p>
        ) : (
          <ModeSwitch value={mode} onChange={onModeChange} />
        )}
        <ChangeNav
          current={current}
          total={result.changes}
          onMove={moveChange}
        />
      </div>
      <div className="diff-frame">
        <table ref={table} className="diff-table">
          <caption className="diff-sr">{label}</caption>
          <TableHead labels={labels} mode={shown} />
          {result.blocks.map(renderBlock)}
        </table>
      </div>
      {result.changes === 0 && (
        <p className="diff-empty-note">두 버전의 내용이 같아요.</p>
      )}
    </div>
  );
}
