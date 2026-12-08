"use client";

import {
  BellRing,
  CreditCard,
  FileCheck,
  MessageSquareText,
  PackageCheck,
  Printer,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { NotificationCenter, type NotificationItem } from "./component";

type Kind = "proof" | "payment" | "print" | "request" | "stock";

type ShopNotice = NotificationItem & { kind: Kind };

// 예제 기준일. 서버와 브라우저가 같은 날짜 묶음을 그린다.
const today = "2026-12-08";
const waitMs = 3000;

const icons: Record<Kind, ReactNode> = {
  proof: <FileCheck size={18} />,
  payment: <CreditCard size={18} />,
  print: <Printer size={18} />,
  request: <MessageSquareText size={18} />,
  stock: <PackageCheck size={18} />,
};

const screens: Record<Kind, string> = {
  proof: "시안 확인",
  payment: "결제 내역(샘플)",
  print: "출력 작업",
  request: "수정 요청",
  stock: "용지 재고",
};

function notice(
  kind: Kind,
  fields: Omit<ShopNotice, "kind" | "icon">,
): ShopNotice {
  return { ...fields, kind, icon: icons[kind] };
}

// 예제 알림. 실제로 보내거나 받지 않고 이 화면의 상태만 바꾼다.
const firstNotices: readonly ShopNotice[] = [
  notice("proof", {
    id: "proof-card",
    title: "책방 명함 시안 승인",
    detail: "손님이 앞면 시안을 승인했어요. 출력 대기열에 올릴 수 있어요.",
    date: today,
    time: "10:24",
    read: false,
  }),
  notice("payment", {
    id: "pay-menu",
    title: "카페 메뉴판 결제 완료(샘플)",
    detail: "A4 12장, 48,000원이 결제됐어요. 예제라서 실제 결제는 없어요.",
    date: today,
    time: "09:10",
    read: false,
  }),
  notice("print", {
    id: "print-poster",
    title: "동네장터 포스터 출력 완료",
    detail: "A2 30장을 모두 출력했어요. 찾아가실 수 있게 포장해 두세요.",
    date: "2026-12-07",
    time: "17:40",
    read: false,
  }),
  notice("request", {
    id: "request-postcard",
    title: "골목 엽서 수정 요청",
    detail: "글자를 조금 더 키워 달라는 요청이 왔어요.",
    date: "2026-12-07",
    time: "13:05",
    read: true,
  }),
  notice("stock", {
    id: "stock-paper",
    title: "랑데뷰 240g 용지 입고",
    detail: "명함 용지 5묶음이 들어왔어요.",
    date: "2026-12-04",
    time: "11:30",
    read: true,
  }),
];

// "새 알림 받기"를 누를 때마다 차례로 도착하는 예제 알림.
const incoming: readonly ShopNotice[] = [
  notice("print", {
    id: "print-card",
    title: "책방 명함 출력 완료",
    detail: "명함 200장을 모두 출력했어요.",
    date: today,
    time: "10:31",
    read: false,
  }),
  notice("proof", {
    id: "proof-menu",
    title: "카페 메뉴판 시안 승인",
    detail: "겨울 메뉴판 시안을 손님이 승인했어요.",
    date: today,
    time: "10:36",
    read: false,
  }),
  notice("payment", {
    id: "pay-postcard",
    title: "골목 엽서 결제 완료(샘플)",
    detail: "엽서 120장, 36,000원이 결제됐어요. 예제라서 실제 결제는 없어요.",
    date: today,
    time: "10:42",
    read: false,
  }),
];

function arriveLabel(waiting: boolean, left: number) {
  if (waiting) return "새 알림 오는 중";
  return left > 0 ? "새 알림 받기" : "예제 알림을 모두 받았어요";
}

function OpenedScreen({ opened }: { opened: ShopNotice | null }) {
  if (!opened)
    return (
      <>
        <h3>작업실 첫 화면</h3>
        <p>알림을 누르면 이 자리에 그 알림의 화면이 열려요.</p>
      </>
    );
  return (
    <>
      <h3>
        <span className="noti-screen-icon" aria-hidden="true">
          {icons[opened.kind]}
        </span>
        {screens[opened.kind]}
      </h3>
      <p>
        <strong>{opened.title}</strong>
      </p>
      <p>{opened.detail}</p>
    </>
  );
}

export default function NotificationCenterDemo() {
  const [notices, setNotices] = useState<readonly ShopNotice[]>(firstNotices);
  const [opened, setOpened] = useState<ShopNotice | null>(null);
  const [received, setReceived] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [message, setMessage] = useState(
    "종 버튼을 눌러 알림함을 열어 보세요.",
  );
  const left = incoming.length - received;

  // 새 알림은 3초 뒤에 온다. 그 사이 알림함을 열면 목록 위에 버튼이 생긴다.
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => {
      const next = incoming[received];
      setWaiting(false);
      if (!next) return;
      setReceived((count) => count + 1);
      setNotices((list) => [next, ...list]);
    }, waitMs);
    return () => window.clearTimeout(timer);
  }, [waiting, received]);

  function receive() {
    if (waiting || left === 0) return;
    setWaiting(true);
  }

  function read(id: string) {
    setNotices((list) =>
      list.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }

  function readAll() {
    setNotices((list) =>
      list.map((item) => (item.read ? item : { ...item, read: true })),
    );
  }

  function dismiss(id: string) {
    setNotices((list) => list.filter((item) => item.id !== id));
  }

  function restore(item: ShopNotice, index: number) {
    setNotices((list) => [...list.slice(0, index), item, ...list.slice(index)]);
  }

  function openNotice(item: ShopNotice) {
    setOpened(item);
    setMessage(`${item.title} 알림에서 ${screens[item.kind]} 화면을 열었어요.`);
  }

  return (
    <section className="demo-surface noti-scene">
      <div className="noti-shop">
        <header className="noti-shop-head">
          <div>
            <p className="noti-eyebrow">
              <Printer size={15} aria-hidden />
              골목 인쇄소
            </p>
            <h2>작업실</h2>
          </div>
          <NotificationCenter
            items={notices}
            today={today}
            onRead={read}
            onReadAll={readAll}
            onDismiss={dismiss}
            onUndoDismiss={restore}
            onOpenItem={openNotice}
          />
        </header>
        <div className="noti-screen">
          <p className="noti-screen-label">지금 보는 화면</p>
          <OpenedScreen opened={opened} />
        </div>
        <p className="noti-message" role="status">
          {message}
        </p>
        <div className="noti-arrive">
          <button
            type="button"
            aria-disabled={waiting || left === 0}
            onClick={receive}
          >
            <BellRing size={16} aria-hidden />
            {arriveLabel(waiting, left)}
          </button>
          <p>
            누르고 3초 뒤에 새 알림이 와요. 그 사이 종 버튼으로 알림함을 열어
            두면 목록 위에 새 알림 버튼이 생겨요.
          </p>
        </div>
        <small className="noti-note">
          예제라서 실제로 알림을 보내거나 결제하지 않아요.
        </small>
      </div>
    </section>
  );
}
