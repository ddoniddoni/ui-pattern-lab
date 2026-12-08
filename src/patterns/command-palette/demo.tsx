"use client";

import { Command as CommandIcon, Printer } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import {
  CommandPalette,
  isPaletteShortcut,
  shortcutLabel,
  useIsMac,
  type Command,
} from "./component";

type Status = "waiting" | "printing" | "done";
type Order = { no: string; title: string; detail: string; status: Status };
type CommandId = "new" | "search" | "start" | "finish" | "view" | "theme";

const statusText: Record<Status, string> = {
  waiting: "인쇄 대기",
  printing: "인쇄 중",
  done: "완료",
};

const firstOrders: Order[] = [
  {
    no: "A-1042",
    title: "골목 산책 엽서",
    detail: "엽서 120장",
    status: "waiting",
  },
  {
    no: "A-1043",
    title: "책방 명함",
    detail: "명함 200장",
    status: "printing",
  },
  {
    no: "A-1044",
    title: "동네 장터 포스터",
    detail: "A2 포스터 30장",
    status: "waiting",
  },
  { no: "A-1041", title: "카페 메뉴판", detail: "A4 12장", status: "done" },
];

// 새 주문 만들기를 누를 때마다 차례로 넣는 예제 주문
const sampleOrders = [
  { title: "독립 잡지 표지", detail: "표지 80장" },
  { title: "꽃집 스티커", detail: "원형 스티커 500장" },
  { title: "전시 초대장", detail: "초대장 150장" },
];

const commandList: (Omit<Command, "run"> & { id: CommandId })[] = [
  {
    id: "new",
    label: "새 주문 만들기",
    group: "주문",
    keywords: ["추가", "접수"],
    shortcut: "N",
  },
  {
    id: "search",
    label: "주문 검색",
    group: "주문",
    keywords: ["찾기", "주문번호"],
  },
  {
    id: "start",
    label: "인쇄 시작",
    group: "인쇄",
    keywords: ["출력", "프린트"],
  },
  {
    id: "finish",
    label: "인쇄 완료로 표시",
    group: "인쇄",
    keywords: ["끝", "마침"],
  },
  {
    id: "view",
    label: "작업 목록 보기 전환",
    group: "화면",
    keywords: ["카드", "보기 방식"],
    shortcut: "V",
  },
  {
    id: "theme",
    label: "데모 테마 바꾸기",
    group: "화면",
    keywords: ["다크", "어둡게", "밝게"],
  },
];

// 텍스트 입력 밖에서 누르는 한 글자 단축키. 한글 자판에서도 쓰도록 키 위치로 찾는다.
const keyCommands: Record<string, CommandId> = { KeyN: "new", KeyV: "view" };

function typing(target: EventTarget) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

export default function CommandPaletteDemo() {
  const mac = useIsMac();
  const [open, setOpen] = useState(false);
  const [orders, setOrders] = useState(firstOrders);
  const [created, setCreated] = useState(0);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"list" | "cards">("list");
  const [scheme, setScheme] = useState<"light" | "dark">();
  const [recent, setRecent] = useState<CommandId[]>([]);
  const [message, setMessage] = useState(
    "명령 찾기를 열어 작업을 실행해 보세요.",
  );
  const searchId = useId();
  const scene = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const keyword = search.trim();
  const visible = orders.filter(
    (order) => order.title.includes(keyword) || order.no.includes(keyword),
  );

  function startNext(from: Status, to: Status, done: string, none: string) {
    const target = orders.find((order) => order.status === from);
    if (!target) {
      setMessage(none);
      return;
    }
    setOrders((list) =>
      list.map((order) =>
        order.no === target.no ? { ...order, status: to } : order,
      ),
    );
    setMessage(`${target.no} ${target.title} ${done}`);
  }

  // 명령은 데모 안의 상태만 바꾼다. 실제 주문, 인쇄, 사이트 설정은 건드리지 않는다.
  function perform(id: CommandId) {
    setRecent((list) =>
      [id, ...list.filter((item) => item !== id)].slice(0, 3),
    );
    if (id === "new") {
      const sample = sampleOrders[created % sampleOrders.length];
      const order: Order = {
        no: `A-${1045 + created}`,
        ...sample,
        status: "waiting",
      };
      setCreated(created + 1);
      setOrders((list) => [order, ...list]);
      setSearch("");
      setMessage(`${order.no} ${order.title} 주문을 만들었어요.`);
    } else if (id === "search") {
      searchInput.current?.focus();
      setMessage(
        "주문 검색란으로 옮겼어요. 주문 이름이나 번호를 입력해 보세요.",
      );
    } else if (id === "start") {
      startNext(
        "waiting",
        "printing",
        "인쇄를 시작했어요.",
        "인쇄를 기다리는 주문이 없어요.",
      );
    } else if (id === "finish") {
      startNext(
        "printing",
        "done",
        "인쇄를 마쳤어요.",
        "지금 인쇄 중인 주문이 없어요.",
      );
    } else if (id === "view") {
      const next = view === "list" ? "cards" : "list";
      setView(next);
      setMessage(
        next === "cards"
          ? "작업을 카드로 보여 줘요."
          : "작업을 목록으로 보여 줘요.",
      );
    } else {
      // 처음에는 바깥 테마를 이어받으므로 지금 보이는 색 구성을 읽어 반대로 바꾼다.
      const current =
        scheme ??
        (scene.current &&
        getComputedStyle(scene.current).colorScheme.includes("dark")
          ? "dark"
          : "light");
      const next = current === "dark" ? "light" : "dark";
      setScheme(next);
      setMessage(
        `작업판만 ${next === "dark" ? "어둡게" : "밝게"} 바꿨어요. 사이트 테마는 그대로예요.`,
      );
    }
  }

  const commands: Command[] = commandList.map((command) => ({
    ...command,
    run: () => perform(command.id),
  }));

  // 데모 영역 안에 포커스가 있을 때만 단축키를 듣는다.
  function listen(event: KeyboardEvent<HTMLElement>) {
    if (isPaletteShortcut(event, mac)) {
      event.preventDefault();
      setOpen(!open);
      return;
    }
    const command = keyCommands[event.code];
    if (
      !open &&
      command &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.shiftKey &&
      !typing(event.target)
    ) {
      event.preventDefault();
      perform(command);
    }
  }

  return (
    <section
      ref={scene}
      className="demo-surface palette-scene"
      data-scheme={scheme}
      tabIndex={-1}
      onKeyDown={listen}
    >
      <div className="palette-board">
        <header className="palette-head">
          <div>
            <p className="palette-eyebrow">
              <Printer size={15} aria-hidden />
              골목 인쇄소
            </p>
            <h2>오늘 인쇄 작업</h2>
          </div>
          <button
            type="button"
            className="palette-open"
            aria-haspopup="dialog"
            aria-keyshortcuts={mac ? "Meta+K" : "Control+K"}
            onClick={(event) => {
              // 사파리는 눌러도 버튼에 포커스를 주지 않으므로 닫은 뒤 돌아올 곳을 직접 정한다.
              event.currentTarget.focus();
              setOpen(true);
            }}
          >
            <CommandIcon size={16} aria-hidden />
            명령 찾기
            <kbd aria-hidden>{shortcutLabel(mac)}</kbd>
          </button>
        </header>
        <div className="palette-field">
          <label htmlFor={searchId}>주문 검색</label>
          <input
            ref={searchInput}
            id={searchId}
            type="search"
            value={search}
            placeholder="주문 이름이나 번호"
            autoComplete="off"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <p className="palette-message" role="status">
          {message}
        </p>
        {visible.length ? (
          <ul
            className="palette-orders"
            data-view={view}
            aria-label="작업 목록"
          >
            {visible.map((order) => (
              <li key={order.no}>
                <span className="palette-order-no">{order.no}</span>
                <strong>{order.title}</strong>
                <span className="palette-order-detail">{order.detail}</span>
                <span className="palette-badge" data-status={order.status}>
                  {statusText[order.status]}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="palette-none">검색과 맞는 주문이 없어요.</p>
        )}
        <small className="palette-note">
          작업판 안에서 {shortcutLabel(mac)}를 눌러도 열려요. 예제라서 실제
          주문이나 인쇄는 하지 않아요.
        </small>
      </div>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        commands={commands}
        recent={recent}
        placeholder="명령 이름이나 초성 (예: ㅇㅅ)"
      />
    </section>
  );
}
