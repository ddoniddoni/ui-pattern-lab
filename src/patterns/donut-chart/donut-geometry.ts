// 고리 조각의 묶음, 백분율, SVG 경로를 계산하는 순수 함수들이다.
// 좌표는 200x200 viewBox 기준이고 12시 방향에서 시계 방향으로 그린다.
const center = 100;
const outer = 84;
const inner = 54;
/** 고른 조각이 바깥으로 나오는 거리 */
const pop = 7;
const fullTurn = Math.PI * 2;

export type DonutItem = {
  /** 범례와 버튼 이름. 항목마다 달라야 한다. */
  name: string;
  /** 0 이상의 값 */
  value: number;
  /** CSS 색 값. light-dark()로 두 테마의 색을 함께 줄 수 있다. */
  color: string;
};

export type DonutMember = { name: string; value: number; percent: number };

export type DonutSlice = {
  name: string;
  value: number;
  /** 묶음 조각은 null이고 CSS의 --donut-other 색을 쓴다. */
  color: string | null;
  /** 반올림한 정수 백분율. 모든 조각을 더하면 100이다. */
  percent: number;
  path: string;
  /** 바깥으로 나올 때 옮길 거리 */
  dx: number;
  dy: number;
  /** 작은 항목을 묶은 조각이면 묶인 항목들, 아니면 빈 배열 */
  members: readonly DonutMember[];
};

type Options = {
  total?: number;
  groupBelow: number;
  otherName: string;
};

// 서버와 브라우저의 삼각함수 끝자리가 달라도 같은 경로 문자열이 나오게 자른다.
const round = (value: number) => Math.round(value * 100) / 100;

function point(angle: number, radius: number) {
  const x = round(center + radius * Math.cos(angle));
  const y = round(center + radius * Math.sin(angle));
  return `${x} ${y}`;
}

function sector(start: number, end: number) {
  const large = end - start > Math.PI ? 1 : 0;
  return [
    `M${point(start, outer)}`,
    `A${outer} ${outer} 0 ${large} 1 ${point(end, outer)}`,
    `L${point(end, inner)}`,
    `A${inner} ${inner} 0 ${large} 0 ${point(start, inner)}`,
    "Z",
  ].join(" ");
}

function slicePath(start: number, end: number) {
  const sweep = end - start;
  if (sweep <= 0) return "";
  // 한 항목이 전부면 시작점과 끝점이 겹쳐 호가 사라지므로 반씩 나눠 그린다.
  if (sweep >= fullTurn - 1e-6) {
    const half = start + Math.PI;
    return `${sector(start, half)} ${sector(half, end)}`;
  }
  return sector(start, end);
}

/**
 * 최대 나머지 방식. 모두 내림한 뒤 모자란 만큼 나머지가 큰 항목부터 1씩 더해
 * 합이 정확히 target이 되게 한다. 나머지가 같으면 앞 항목이 먼저 받는다.
 */
function splitPercents(values: readonly number[], target: number) {
  const sum = values.reduce((total, value) => total + value, 0);
  if (sum <= 0 || target <= 0) return values.map(() => 0);
  const exact = values.map((value) => (value / sum) * target);
  const result = exact.map((value) => Math.floor(value));
  let left = target - result.reduce((total, value) => total + value, 0);
  const order = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (const { index } of order) {
    if (left <= 0) break;
    result[index] += 1;
    left -= 1;
  }
  return result;
}

// 기준보다 작은 항목이 둘 이상일 때만 묶는다. 하나뿐이면 그대로 둔다.
function splitSmall(items: readonly DonutItem[], total: number, below: number) {
  const small = items.filter((item) => item.value / total < below);
  if (small.length < 2) return { main: items, small: [] };
  const smallSet = new Set(small);
  return { main: items.filter((item) => !smallSet.has(item)), small };
}

type Part = {
  name: string;
  value: number;
  color: string | null;
  members: readonly DonutItem[];
};

function partsOf(items: readonly DonutItem[], total: number, options: Options) {
  const { main, small } = splitSmall(items, total, options.groupBelow);
  const parts: Part[] = main.map((item) => ({ ...item, members: [] }));
  if (small.length > 0) {
    parts.push({
      name: options.otherName,
      value: small.reduce((sum, item) => sum + item.value, 0),
      color: null,
      members: small,
    });
  }
  return parts;
}

function membersOf(part: Part, percent: number): DonutMember[] {
  const shares = splitPercents(
    part.members.map((member) => member.value),
    percent,
  );
  return part.members.map((member, index) => ({
    name: member.name,
    value: member.value,
    percent: shares[index],
  }));
}

export function buildDonut(items: readonly DonutItem[], options: Options) {
  const sum = items.reduce((total, item) => total + item.value, 0);
  const total = Math.max(options.total ?? 0, sum);
  if (total <= 0) return { total: 0, slices: [] as DonutSlice[] };
  const parts = partsOf(items, total, options);
  // 합계가 항목 합보다 크면 남는 몫도 반올림에 넣고 고리에서는 빈칸으로 둔다.
  const values = parts.map((part) => part.value);
  const percents = splitPercents([...values, total - sum], 100);
  let start = 0;
  const slices = parts.map((part, index): DonutSlice => {
    const from = -Math.PI / 2 + (start / total) * fullTurn;
    start += part.value;
    const to = -Math.PI / 2 + (start / total) * fullTurn;
    const middle = (from + to) / 2;
    return {
      name: part.name,
      value: part.value,
      color: part.color,
      percent: percents[index],
      path: slicePath(from, to),
      dx: round(pop * Math.cos(middle)),
      dy: round(pop * Math.sin(middle)),
      members: membersOf(part, percents[index]),
    };
  });
  return { total, slices };
}

/** 값이 있는데 반올림해 0%가 되면 "1% 미만"으로 적는다. */
export function percentText(percent: number, value: number) {
  return percent === 0 && value > 0 ? "1% 미만" : `${percent}%`;
}
