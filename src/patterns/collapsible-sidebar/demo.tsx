"use client";

import {
  ClipboardList,
  FileImage,
  LayoutDashboard,
  Printer,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { useState } from "react";
import { CollapsibleSidebar, type SidebarItem } from "./component";

const menu: readonly SidebarItem[] = [
  {
    id: "dashboard",
    label: "대시보드",
    icon: <LayoutDashboard size={20} />,
  },
  {
    id: "orders",
    label: "주문",
    icon: <ClipboardList size={20} />,
    children: [
      { id: "orders-active", label: "진행 중" },
      { id: "orders-done", label: "완료" },
    ],
  },
  { id: "proofs", label: "시안", icon: <FileImage size={20} /> },
  { id: "clients", label: "거래처", icon: <Users size={20} /> },
  { id: "settings", label: "설정", icon: <Settings size={20} /> },
];

type Row = { id: string; title: string; detail: string; badge: string };
type Screen = { path: string; title: string; summary: string; rows: Row[] };

// 예제 화면. 실제 주문이나 거래처 정보는 없고 링크는 이 화면의 상태만 바꾼다.
const screens: Record<string, Screen> = {
  dashboard: {
    path: "골목 인쇄소",
    title: "대시보드",
    summary: "오늘 처리할 작업 4건",
    rows: [
      {
        id: "card",
        title: "책방 오후 명함 200장",
        detail: "오늘 오후 4시 출고",
        badge: "출고",
      },
      {
        id: "menu",
        title: "골목 카페 메뉴판",
        detail: "거래처 시안 확인 대기",
        badge: "시안",
      },
      {
        id: "poster",
        title: "동네장터 포스터 30장",
        detail: "인쇄기 2번에서 출력 중",
        badge: "인쇄",
      },
      {
        id: "sticker",
        title: "꽃집 원형 스티커 500장",
        detail: "용지 입고 확인 필요",
        badge: "준비",
      },
    ],
  },
  "orders-active": {
    path: "주문 / 진행 중",
    title: "진행 중인 주문",
    summary: "마감이 가까운 순서로 3건",
    rows: [
      {
        id: "card",
        title: "책방 오후 명함 200장",
        detail: "12월 8일 출고, 스노우지 250g",
        badge: "오늘",
      },
      {
        id: "poster",
        title: "동네장터 포스터 30장",
        detail: "12월 9일 출고, A2 아트지",
        badge: "내일",
      },
      {
        id: "sticker",
        title: "꽃집 원형 스티커 500장",
        detail: "12월 11일 출고, 지름 50mm",
        badge: "3일 뒤",
      },
    ],
  },
  "orders-done": {
    path: "주문 / 완료",
    title: "완료한 주문",
    summary: "이번 주에 내보낸 주문 2건",
    rows: [
      {
        id: "flyer",
        title: "요가원 전단 1,000장",
        detail: "12월 5일 출고",
        badge: "완료",
      },
      {
        id: "coupon",
        title: "빵집 쿠폰 300장",
        detail: "12월 4일 방문 수령",
        badge: "완료",
      },
    ],
  },
  proofs: {
    path: "골목 인쇄소",
    title: "시안",
    summary: "거래처 확인을 기다리는 시안 2건",
    rows: [
      {
        id: "menu",
        title: "골목 카페 메뉴판 2차 시안",
        detail: "어제 보냄, 가격 줄 수정",
        badge: "대기",
      },
      {
        id: "sign",
        title: "세탁소 안내판 1차 시안",
        detail: "오늘 보냄",
        badge: "대기",
      },
    ],
  },
  clients: {
    path: "골목 인쇄소",
    title: "거래처",
    summary: "자주 주문하는 거래처 3곳",
    rows: [
      {
        id: "books",
        title: "책방 오후",
        detail: "명함과 책갈피, 월 2회",
        badge: "단골",
      },
      {
        id: "cafe",
        title: "골목 카페",
        detail: "메뉴판과 컵 홀더",
        badge: "단골",
      },
      {
        id: "flower",
        title: "꽃집 봄날",
        detail: "스티커와 리본 띠지",
        badge: "신규",
      },
    ],
  },
  settings: {
    path: "골목 인쇄소",
    title: "설정",
    summary: "작업 화면 기본값",
    rows: [
      {
        id: "hours",
        title: "영업 시간",
        detail: "평일 10:00부터 19:00까지",
        badge: "기본",
      },
      {
        id: "paper",
        title: "기본 용지",
        detail: "스노우지 250g",
        badge: "기본",
      },
    ],
  },
};

const firstMessage = "[ 키로 사이드바를 접고 펼 수 있어요.";

function matches(row: Row, query: string) {
  return `${row.title} ${row.detail}`.includes(query);
}

export default function CollapsibleSidebarDemo() {
  const [current, setCurrent] = useState("orders-active");
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState(firstMessage);
  const screen = screens[current];
  const keyword = query.trim();
  const rows = keyword
    ? screen.rows.filter((row) => matches(row, keyword))
    : screen.rows;

  function navigate(id: string) {
    setCurrent(id);
    setQuery("");
    setMessage(`${screens[id].title} 화면을 열었어요.`);
  }

  function changeCollapsed(next: boolean) {
    setCollapsed(next);
    setMessage(next ? "사이드바를 접었어요." : "사이드바를 펼쳤어요.");
  }

  return (
    <section className="demo-surface sidebar-scene">
      <CollapsibleSidebar
        label="작업 관리 메뉴"
        brand="골목 인쇄소"
        brandIcon={<Printer size={22} />}
        items={menu}
        current={current}
        onNavigate={navigate}
        collapsed={collapsed}
        onCollapsedChange={changeCollapsed}
        toolbar={
          <label className="sidebar-search">
            <Search size={17} aria-hidden />
            <input
              type="search"
              aria-label="작업 검색"
              placeholder="작업 이름으로 찾기"
              value={query}
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        }
      >
        <div className="sidebar-page">
          <p className="sidebar-page-path">{screen.path}</p>
          <h2>{screen.title}</h2>
          <p className="sidebar-page-summary">{screen.summary}</p>
          {rows.length ? (
            <ul className="sidebar-rows" aria-label={`${screen.title} 목록`}>
              {rows.map((row) => (
                <li key={row.id} className="sidebar-row">
                  <span className="sidebar-row-text">
                    <strong>{row.title}</strong>
                    <small>{row.detail}</small>
                  </span>
                  <span className="sidebar-badge">{row.badge}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="sidebar-empty">
              &lsquo;{keyword}&rsquo;에 맞는 작업이 없어요.
            </p>
          )}
          <p className="sidebar-status" role="status">
            {message}
          </p>
          <small className="sidebar-note">
            예제라서 실제 화면으로 이동하지 않아요. 검색칸에 입력할 때는 [ 키가
            글자로 들어가요.
          </small>
        </div>
      </CollapsibleSidebar>
    </section>
  );
}
