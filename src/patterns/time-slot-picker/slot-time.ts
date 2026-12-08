import type { TimeSlot } from "./component";

// 시각은 자정부터 지난 분으로 다룬다. 870은 오후 2시 30분이다.

export type SlotState = TimeSlot & {
  /** open은 고를 수 있는 칸, closed는 마감, blocked는 이어질 칸이 모자람 */
  status: "open" | "closed" | "blocked";
  /** blocked일 때 시작할 수 없는 이유 */
  problem?: string;
};

export function periodOf(minutes: number) {
  return minutes < 720 ? "오전" : "오후";
}

/** "2시 30분". 오전과 오후는 붙이지 않는다. */
export function clockText(minutes: number) {
  const hour = Math.floor(minutes / 60) % 12 || 12;
  const minute = minutes % 60;
  return minute === 0 ? `${hour}시` : `${hour}시 ${minute}분`;
}

/** "오후 2시 30분" */
export function formatTime(minutes: number) {
  return `${periodOf(minutes)} ${clockText(minutes)}`;
}

/** "오후 2시부터 3시까지". 앞뒤가 같은 오전이나 오후면 뒤에서는 뺀다. */
export function formatRange(
  start: number,
  end: number,
  format: (minutes: number) => string,
) {
  const from = format(start);
  const to = format(end);
  const [head] = from.split(" ");
  const same = to.startsWith(`${head} `);
  return `${from}부터 ${same ? to.slice(head.length + 1) : to}까지`;
}

/** 30분, 1시간, 1시간 30분 */
export function durationText(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  if (hour === 0) return `${minute}분`;
  return minute === 0 ? `${hour}시간` : `${hour}시간 ${minute}분`;
}

// 받침이 있으면 "을", 없으면 "를"을 붙인다.
function withObject(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const final = code >= 0 && code < 11172 && code % 28 !== 0;
  return `${word}${final ? "을" : "를"}`;
}

// 고른 칸부터 duration개가 끊기지 않고 비어 있는지 본다.
function problemAt(
  slots: readonly TimeSlot[],
  index: number,
  duration: number,
  purpose: string,
) {
  const slot = slots[index];
  const length = durationText((slot.end - slot.start) * duration);
  const need = `${length} ${withObject(purpose)} 시작할 수 없어요`;
  for (let step = 1; step < duration; step += 1) {
    const before = slots[index + step - 1];
    const next = slots[index + step];
    if (!next || next.start !== before.end) {
      return `이어지는 칸이 없어 ${need}`;
    }
    if (!next.available) return `다음 칸이 마감이라 ${need}`;
  }
  return undefined;
}

/** 칸마다 고를 수 있는지와 고를 수 없는 이유를 붙인다. */
export function slotStates(
  slots: readonly TimeSlot[],
  duration: number,
  purpose: string,
): SlotState[] {
  return slots.map((slot, index): SlotState => {
    if (!slot.available) return { ...slot, status: "closed" };
    const problem = problemAt(slots, index, duration, purpose);
    return problem
      ? { ...slot, status: "blocked", problem }
      : { ...slot, status: "open" };
  });
}
