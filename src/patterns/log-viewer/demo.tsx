"use client";

import { useEffect, useState } from "react";
import { LogViewer } from "./component";
import { logLevels, type LogEntry, type LogLevel } from "./log-lines";

type PressLine = LogEntry & { seq: number };

const limit = 500;
const interval = 800;
const openingLines = 24;
const burstLines = 100;
const printers = ["1번 인쇄기", "2번 인쇄기", "3번 인쇄기"];
const jobs = [
  "카페 메뉴판",
  "돌잔치 초대장",
  "빵집 스티커",
  "치과 명함",
  "학원 전단지",
  "독서 모임 소책자",
];

// 고정된 씨앗값으로 매번 같은 순서의 난수를 만든다(mulberry32).
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

// 9시 30분에 첫 줄을 받고 0.8초마다 한 줄씩 받은 것으로 시각을 정한다.
// 실제 시계를 읽지 않으므로 서버와 브라우저가 같은 줄을 그린다.
function clockAt(seq: number) {
  const seconds = 9 * 3600 + 30 * 60 + Math.floor((seq * interval) / 1000);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds % 60)}`;
}

// 평소 작업 줄. 용지 이야기는 넣지 않고 아래의 정해진 순번에만 둔다.
function routine(random: () => number): Pick<LogEntry, "level" | "message"> {
  const pick = <T,>(list: readonly T[]) =>
    list[Math.floor(random() * list.length)];
  const printer = pick(printers);
  const job = pick(jobs);
  const roll = random();
  if (roll < 0.06) {
    const toner = 5 + Math.floor(random() * 10);
    return { level: "warn", message: `${printer} 토너 ${toner}% 남음` };
  }
  if (roll < 0.3) {
    return { level: "info", message: `${printer} ${job} 인쇄 시작` };
  }
  if (roll < 0.7) {
    const total = 20 + Math.floor(random() * 180);
    const done = 1 + Math.floor(random() * total);
    return {
      level: "info",
      message: `${printer} ${job} ${done}/${total}장 출력`,
    };
  }
  if (roll < 0.88) {
    return { level: "info", message: `${printer} ${job} 인쇄 완료` };
  }
  const queue = 1 + Math.floor(random() * 6);
  return { level: "info", message: `${printer} 대기열 ${queue}건` };
}

// 37줄마다 용지 걸림 오류와 해결 안내, 23줄마다 용지 부족 경고가 들어온다.
// 나머지 내용은 순번마다 정한 씨앗값 난수로 고른다.
function lineAt(seq: number): PressLine {
  const random = seeded(20261208 + seq * 7919);
  const base = { id: `line-${seq}`, seq, time: clockAt(seq) };
  const jammed = printers[Math.floor(seq / 37) % printers.length];
  if (seq % 37 === 30) {
    return {
      ...base,
      level: "error",
      message: `${jammed} 용지 걸림. 뒤 덮개를 열고 걸린 종이를 빼 주세요`,
    };
  }
  if (seq % 37 === 34) {
    return {
      ...base,
      level: "info",
      message: `${jammed} 용지 걸림 해결, 인쇄를 이어서 해요`,
    };
  }
  if (seq % 23 === 5) {
    const printer = printers[Math.floor(random() * printers.length)];
    const sheets = 8 + Math.floor(random() * 30);
    return {
      ...base,
      level: "warn",
      message: `${printer} 용지 부족, A4 ${sheets}장 남음`,
    };
  }
  return { ...base, ...routine(random) };
}

function receive(list: readonly PressLine[], count: number) {
  const next = (list.at(-1)?.seq ?? -1) + 1;
  const added = Array.from({ length: count }, (_, step) => lineAt(next + step));
  return [...list, ...added].slice(-limit);
}

const opening = receive([], openingLines);

export default function LogViewerDemo() {
  const [entries, setEntries] = useState<readonly PressLine[]>(opening);
  const [follow, setFollow] = useState(true);
  const [levels, setLevels] = useState<LogLevel[]>([...logLevels]);
  const [query, setQuery] = useState("");

  // 따라가기를 멈춘 동안에도 새 줄은 계속 받는다.
  useEffect(() => {
    const timer = window.setInterval(
      () => setEntries((list) => receive(list, 1)),
      interval,
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="demo-surface log-scene">
      <div className="log-demo-card">
        <p className="log-demo-eyebrow">골목 인쇄소 인쇄기 3대</p>
        <h2>인쇄기 작업 로그</h2>
        <p className="log-demo-lead">
          0.8초마다 새 줄이 들어와요. 위로 올려 읽는 동안에는 화면이 멈추고
          들어온 줄 수를 알려 줘요. 최근 {limit}줄만 남겨요.
        </p>
        <LogViewer
          label="인쇄기 작업 로그"
          entries={entries}
          follow={follow}
          onFollowChange={setFollow}
          levels={levels}
          onLevelsChange={setLevels}
          query={query}
          onQueryChange={setQuery}
          limit={limit}
        />
        <div className="log-demo-foot">
          <button
            type="button"
            className="log-demo-burst"
            onClick={() => setEntries((list) => receive(list, burstLines))}
          >
            {burstLines}줄 한꺼번에 받기
          </button>
          <small className="log-demo-note">
            예제 데이터라서 실제 인쇄기와 연결되지 않아요. 줄 복사만 이 기기의
            클립보드를 써요.
          </small>
        </div>
      </div>
    </section>
  );
}
