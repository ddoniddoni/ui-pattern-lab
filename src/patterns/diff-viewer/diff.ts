// 두 버전의 글을 줄 단위로 비교하고, 바뀐 줄 안에서 다시 낱말 단위로 비교한다.
// 수천 줄이 넘는 문서라면 표 대신 Myers 알고리즘처럼 메모리를 덜 쓰는
// 방식으로 바꾸세요.

export type DiffKind = "same" | "add" | "del";

export type WordPart = { kind: DiffKind; text: string; start: number };

export type DiffLine = {
  kind: DiffKind;
  text: string;
  oldNo: number | null;
  newNo: number | null;
  // 짝을 이룬 바뀐 줄이면 낱말 단위 조각이 들어 있다.
  parts: readonly WordPart[] | null;
};

export type SplitRow = {
  id: string;
  left: DiffLine | null;
  right: DiffLine | null;
};

export type DiffBlock =
  | { type: "same"; id: string; lines: readonly DiffLine[] }
  | { type: "fold"; id: string; lines: readonly DiffLine[] }
  | {
      type: "change";
      id: string;
      index: number;
      unified: readonly DiffLine[];
      split: readonly SplitRow[];
    };

export type DiffResult = {
  blocks: readonly DiffBlock[];
  added: number;
  removed: number;
  changes: number;
};

type Op = { kind: DiffKind; a: number; b: number };

// 접힌 구간이 이보다 적은 줄을 숨기게 되면 접지 않고 그대로 보여 준다.
const minFold = 3;
// 바뀐 줄 두 개의 낱말이 이 비율 이상 겹쳐야 같은 줄을 고친 것으로 보고
// 짝을 짓는다.
const pairRatio = 0.4;

// 공백, 숫자 묶음(4,500처럼 쉼표와 점 포함), 글자 묶음, 그 밖의 기호
// 한 자로 나눈다.
// 한글은 공백으로 나뉘고 "4,500원"은 숫자 "4,500"과 "원"으로 나뉜다.
const tokenPattern = /\s+|\d+(?:[.,:]\d+)*|[\p{L}\p{M}]+|[^\s\d\p{L}\p{M}]/gu;

function tokenize(text: string) {
  return text.match(tokenPattern) ?? [];
}

function splitLines(text: string) {
  if (text === "") return [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

// 최장 공통 부분열 길이를 뒤에서부터 표로 채운 뒤, 앞에서부터 따라가며
// 같음, 삭제, 추가 순서를 만든다. 같은 길이면 삭제를 먼저 둔다.
function sequenceOps(a: readonly string[], b: readonly string[]) {
  const width = b.length + 1;
  const table = new Int32Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      table[i * width + j] =
        a[i] === b[j]
          ? table[(i + 1) * width + j + 1] + 1
          : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }
  const ops: Op[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      ops.push({ kind: "same", a: i, b: j });
      i += 1;
      j += 1;
    } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) {
      ops.push({ kind: "del", a: i, b: -1 });
      i += 1;
    } else {
      ops.push({ kind: "add", a: -1, b: j });
      j += 1;
    }
  }
  for (; i < a.length; i += 1) ops.push({ kind: "del", a: i, b: -1 });
  for (; j < b.length; j += 1) ops.push({ kind: "add", a: -1, b: j });
  return ops;
}

function similarity(before: string, after: string) {
  const a = tokenize(before).filter((token) => token.trim() !== "");
  const b = tokenize(after).filter((token) => token.trim() !== "");
  if (a.length + b.length === 0) return 1;
  const common = sequenceOps(a, b).filter((op) => op.kind === "same").length;
  return (common * 2) / (a.length + b.length);
}

type Piece = { kind: DiffKind; text: string };

// 바뀐 낱말 사이의 공백 하나만 같다고 남으면 조각이 잘게 나뉘므로
// 바뀐 쪽에 붙인다.
function joinGaps(pieces: readonly Piece[]) {
  const joined: Piece[] = [];
  pieces.forEach((piece, index) => {
    const prev = pieces[index - 1];
    const next = pieces[index + 1];
    const gap =
      piece.kind === "same" &&
      piece.text.trim() === "" &&
      prev !== undefined &&
      next !== undefined &&
      prev.kind !== "same" &&
      next.kind !== "same";
    if (!gap) {
      joined.push(piece);
      return;
    }
    joined.push({ kind: "del", text: piece.text });
    joined.push({ kind: "add", text: piece.text });
  });
  return joined;
}

// 한쪽 줄에 해당하는 조각만 골라 이웃한 같은 종류끼리 합친다.
function sideParts(pieces: readonly Piece[], skip: DiffKind) {
  const parts: WordPart[] = [];
  let start = 0;
  for (const piece of pieces) {
    if (piece.kind === skip) continue;
    const last = parts[parts.length - 1];
    if (last && last.kind === piece.kind) {
      parts[parts.length - 1] = { ...last, text: last.text + piece.text };
    } else {
      parts.push({ kind: piece.kind, text: piece.text, start });
    }
    start += piece.text.length;
  }
  return parts;
}

function wordParts(before: string, after: string) {
  const a = tokenize(before);
  const b = tokenize(after);
  const pieces = joinGaps(
    sequenceOps(a, b).map((op) => ({
      kind: op.kind,
      text: op.kind === "add" ? b[op.b] : a[op.a],
    })),
  );
  return { before: sideParts(pieces, "add"), after: sideParts(pieces, "del") };
}

// 삭제한 줄마다 아직 짝이 없는 뒤쪽 추가 줄 중 처음으로 충분히 닮은 줄과
// 짝을 짓는다. 짝은 순서를 거스르지 않는다.
function pairLines(dels: readonly string[], adds: readonly string[]) {
  const pairs: Array<[number, number]> = [];
  let from = 0;
  dels.forEach((text, d) => {
    for (let a = from; a < adds.length; a += 1) {
      if (similarity(text, adds[a]) >= pairRatio) {
        pairs.push([d, a]);
        from = a + 1;
        return;
      }
    }
  });
  return pairs;
}

function rowId(left: DiffLine | null, right: DiffLine | null) {
  return `${left?.oldNo ?? "x"}-${right?.newNo ?? "x"}`;
}

// 짝이 없는 삭제 줄과 추가 줄은 차례대로 한 행에 나란히 둔다.
function zipRows(dels: readonly DiffLine[], adds: readonly DiffLine[]) {
  const rows: SplitRow[] = [];
  for (let n = 0; n < Math.max(dels.length, adds.length); n += 1) {
    const left = dels[n] ?? null;
    const right = adds[n] ?? null;
    rows.push({ id: rowId(left, right), left, right });
  }
  return rows;
}

type Run = { changed: boolean; ops: Op[] };

function changeBlock(
  ops: readonly Op[],
  index: number,
  a: readonly string[],
  b: readonly string[],
): DiffBlock {
  const delOps = ops.filter((op) => op.kind === "del");
  const addOps = ops.filter((op) => op.kind === "add");
  const pairs = pairLines(
    delOps.map((op) => a[op.a]),
    addOps.map((op) => b[op.b]),
  );
  const delParts = new Map<number, readonly WordPart[]>();
  const addParts = new Map<number, readonly WordPart[]>();
  for (const [d, n] of pairs) {
    const words = wordParts(a[delOps[d].a], b[addOps[n].b]);
    delParts.set(d, words.before);
    addParts.set(n, words.after);
  }
  const dels: DiffLine[] = delOps.map((op, d) => ({
    kind: "del",
    text: a[op.a],
    oldNo: op.a + 1,
    newNo: null,
    parts: delParts.get(d) ?? null,
  }));
  const adds: DiffLine[] = addOps.map((op, n) => ({
    kind: "add",
    text: b[op.b],
    oldNo: null,
    newNo: op.b + 1,
    parts: addParts.get(n) ?? null,
  }));
  const split: SplitRow[] = [];
  let d = 0;
  let n = 0;
  for (const [pd, pn] of pairs) {
    split.push(...zipRows(dels.slice(d, pd), adds.slice(n, pn)));
    split.push({
      id: rowId(dels[pd], adds[pn]),
      left: dels[pd],
      right: adds[pn],
    });
    d = pd + 1;
    n = pn + 1;
  }
  split.push(...zipRows(dels.slice(d), adds.slice(n)));
  return {
    type: "change",
    id: `change-${index}`,
    index,
    unified: [...dels, ...adds],
    split,
  };
}

// 바뀌지 않은 구간은 바뀐 줄 앞뒤로 context줄만 남기고 가운데를 접는다.
function sameBlocks(
  lines: readonly DiffLine[],
  keepHead: number,
  keepTail: number,
): DiffBlock[] {
  const hidden = lines.length - keepHead - keepTail;
  if (hidden < minFold) {
    return [{ type: "same", id: `same-${lines[0].oldNo}`, lines }];
  }
  const head = lines.slice(0, keepHead);
  const middle = lines.slice(keepHead, keepHead + hidden);
  const tail = lines.slice(keepHead + hidden);
  const blocks: DiffBlock[] = [];
  if (head.length) {
    blocks.push({ type: "same", id: `same-${head[0].oldNo}`, lines: head });
  }
  blocks.push({ type: "fold", id: `fold-${middle[0].oldNo}`, lines: middle });
  if (tail.length) {
    blocks.push({ type: "same", id: `same-${tail[0].oldNo}`, lines: tail });
  }
  return blocks;
}

function groupRuns(ops: readonly Op[]) {
  const runs: Run[] = [];
  for (const op of ops) {
    const changed = op.kind !== "same";
    const last = runs[runs.length - 1];
    if (last && last.changed === changed) last.ops.push(op);
    else runs.push({ changed, ops: [op] });
  }
  return runs;
}

export function compareTexts(
  before: string,
  after: string,
  context: number,
): DiffResult {
  const a = splitLines(before);
  const b = splitLines(after);
  const runs = groupRuns(sequenceOps(a, b));
  const hasChange = runs.some((run) => run.changed);
  const keep = Math.max(0, Math.floor(context));
  const blocks: DiffBlock[] = [];
  let changes = 0;
  runs.forEach((run, index) => {
    if (run.changed) {
      blocks.push(changeBlock(run.ops, changes, a, b));
      changes += 1;
      return;
    }
    const lines: DiffLine[] = run.ops.map((op) => ({
      kind: "same",
      text: a[op.a],
      oldNo: op.a + 1,
      newNo: op.b + 1,
      parts: null,
    }));
    if (!hasChange) {
      blocks.push({ type: "same", id: "same-all", lines });
      return;
    }
    const first = index === 0;
    const last = index === runs.length - 1;
    blocks.push(...sameBlocks(lines, first ? 0 : keep, last ? 0 : keep));
  });
  const ops = runs.flatMap((run) => run.ops);
  return {
    blocks,
    added: ops.filter((op) => op.kind === "add").length,
    removed: ops.filter((op) => op.kind === "del").length,
    changes,
  };
}
