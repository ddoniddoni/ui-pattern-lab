"use client";

import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Flag,
  House,
  IdCard,
  ImageIcon,
  Mail,
  Newspaper,
  Sticker,
  Ticket,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useId, useState } from "react";
import { BottomNavigation, type BottomNavItem } from "./component";

type ScreenId = "home" | "orders" | "alerts" | "me";
type Tone = "progress" | "review" | "ready" | "done";

type Product = {
  name: string;
  detail: string;
  price: number;
  icon: LucideIcon;
};
type Order = { id: string; name: string; date: string; tone: Tone };
type Notice = { id: string; title: string; time: string; fresh: boolean };

function product(
  name: string,
  detail: string,
  price: number,
  icon: LucideIcon,
): Product {
  return { name, detail, price, icon };
}

function order(id: string, name: string, date: string, tone: Tone): Order {
  return { id, name, date, tone };
}

function notice(
  id: string,
  title: string,
  time: string,
  fresh = false,
): Notice {
  return { id, title, time, fresh };
}

const products: readonly Product[] = [
  product("명함", "200장부터, 무광과 유광", 8000, IdCard),
  product("스티커", "원형, 사각, 자유형 칼선", 12000, Sticker),
  product("전단지", "A5와 A4, 양면 인쇄", 25000, Newspaper),
  product("포스터", "A3부터 A1까지", 6000, ImageIcon),
  product("메뉴판", "코팅과 링 제본", 15000, BookOpen),
  product("엽서", "두꺼운 아트지 300g", 9000, Mail),
  product("현수막", "가게 앞 가로형", 32000, Flag),
  product("쿠폰", "번호 넣기와 절취선", 11000, Ticket),
  product("탁상 달력", "2027년 13장 구성", 18000, CalendarDays),
  product("봉투", "가게 이름 찍은 소봉투", 14000, Mail),
];

const tones: Record<Tone, string> = {
  progress: "인쇄 중",
  review: "시안 확인",
  ready: "찾아가기",
  done: "완료",
};

const orders: readonly Order[] = [
  order("A-1208", "책방 명함 200장", "12월 8일", "progress"),
  order("A-1207", "카페 메뉴판 12장", "12월 7일", "review"),
  order("A-1205", "동네장터 포스터 30장", "12월 5일", "ready"),
  order("A-1203", "골목 엽서 100장", "12월 3일", "done"),
  order("A-1130", "빵집 스티커 500장", "11월 30일", "done"),
  order("A-1127", "꽃집 쿠폰 300장", "11월 27일", "done"),
  order("A-1124", "공방 전단지 1,000장", "11월 24일", "done"),
  order("A-1120", "세탁소 현수막 1장", "11월 20일", "done"),
  order("A-1116", "식당 메뉴판 8장", "11월 16일", "done"),
  order("A-1111", "학원 탁상 달력 50부", "11월 11일", "done"),
  order("A-1106", "책방 봉투 200장", "11월 6일", "done"),
  order("A-1102", "카페 명함 100장", "11월 2일", "done"),
];

const notices: readonly Notice[] = [
  notice("proof", "카페 메뉴판 시안이 도착했어요", "오늘 10:24", true),
  notice("print", "책방 명함 인쇄를 시작했어요", "오늘 09:10", true),
  notice("pickup", "동네장터 포스터를 찾아가세요", "어제 17:40", true),
  notice("done", "골목 엽서 주문이 끝났어요", "12월 4일"),
  notice("coupon", "단골 적립금 1,000원이 쌓였어요", "12월 1일"),
  notice("sticker", "빵집 스티커를 받으셨나요?", "11월 30일"),
  notice("holiday", "12월 25일은 쉬어요", "11월 28일"),
  notice("flyer", "공방 전단지 배송이 끝났어요", "11월 25일"),
  notice("banner", "세탁소 현수막을 달아 드렸어요", "11월 21일"),
];
// 알림 탭 배지 수. 처음에 읽지 않은 알림 수와 같다.
const freshCount = notices.filter((item) => item.fresh).length;

const profile: readonly { term: string; value: string }[] = [
  { term: "적립금", value: "3,200원" },
  { term: "배송지", value: "서울 마포구 골목길 12 (샘플)" },
  { term: "결제 수단", value: "등록하지 않음 (예제)" },
  { term: "자주 쓰는 파일", value: "명함_앞면.pdf 외 2개" },
  { term: "받는 알림", value: "시안 도착, 인쇄 완료" },
  { term: "가게 시간", value: "평일 10시부터 19시" },
];

function HomeScreen({ onOpenOrders }: { onOpenOrders: () => void }) {
  return (
    <>
      <header className="bnav-demo-head">
        <h2>골목 인쇄소</h2>
        <span>어서 오세요</span>
      </header>
      <section className="bnav-demo-card" aria-label="진행 중인 주문">
        <strong>진행 중인 주문 2건</strong>
        <p>책방 명함 200장이 오늘 오후 4시에 나와요.</p>
        <button type="button" onClick={onOpenOrders}>
          주문 보기
        </button>
      </section>
      <h3 className="bnav-demo-sub">자주 찾는 인쇄물</h3>
      <ul className="bnav-demo-list">
        {products.map(({ name, detail, price, icon: Icon }) => (
          <li key={name}>
            <span className="bnav-demo-thumb">
              <Icon size={20} aria-hidden />
            </span>
            <div>
              {name}
              <small>{detail}</small>
            </div>
            <b>{price.toLocaleString("ko-KR")}원부터</b>
          </li>
        ))}
      </ul>
    </>
  );
}

function OrdersScreen() {
  return (
    <>
      <header className="bnav-demo-head">
        <h2>주문</h2>
        <span>최근 12건</span>
      </header>
      <ul className="bnav-demo-list">
        {orders.map(({ id, name, date, tone }) => (
          <li key={id}>
            <div>
              {name}
              <small>
                {id}, {date} 접수
              </small>
            </div>
            <span className="bnav-demo-chip" data-tone={tone}>
              {tones[tone]}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function AlertsScreen({
  unread,
  onReadAll,
}: {
  unread: boolean;
  onReadAll: () => void;
}) {
  return (
    <>
      <header className="bnav-demo-head">
        <h2>알림</h2>
        <button
          type="button"
          aria-disabled={!unread}
          onClick={() => {
            if (unread) onReadAll();
          }}
        >
          모두 읽음
        </button>
      </header>
      <ul className="bnav-demo-list">
        {notices.map(({ id, title, time, fresh }) => {
          const unseen = unread && fresh;
          return (
            <li key={id} data-unread={unseen}>
              <span className="bnav-demo-dot" aria-hidden />
              <div>
                {unseen && <span className="sr-only">읽지 않음, </span>}
                {title}
                <small>{time}</small>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ProfileScreen() {
  return (
    <>
      <header className="bnav-demo-head">
        <h2>내 정보</h2>
        <span>단골 2년째</span>
      </header>
      <section className="bnav-demo-card" aria-label="내 정보 요약">
        <strong>골목 단골님</strong>
        <p>이번 달에 주문 4건을 맡기셨어요.</p>
      </section>
      <dl className="bnav-demo-facts">
        {profile.map(({ term, value }) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export default function BottomNavigationDemo() {
  const [screen, setScreen] = useState<ScreenId>("home");
  const [unread, setUnread] = useState(true);
  const [hideOnScroll, setHideOnScroll] = useState(true);
  const noteId = useId();
  const items: readonly BottomNavItem<ScreenId>[] = [
    { id: "home", label: "홈", href: "#홈", icon: House },
    { id: "orders", label: "주문", href: "#주문", icon: ClipboardList },
    {
      id: "alerts",
      label: "알림",
      href: "#알림",
      icon: Bell,
      badge: unread ? freshCount : 0,
      badgeLabel: "새 알림",
    },
    { id: "me", label: "내 정보", href: "#내-정보", icon: UserRound },
  ];

  return (
    <div className="demo-surface bnav-scene">
      <div className="bnav-demo-stage">
        <div className="bnav-demo-phone">
          <BottomNavigation
            label="인쇄소 주요 화면"
            items={items}
            current={screen}
            onNavigate={setScreen}
            hideOnScroll={hideOnScroll}
          >
            {screen === "home" && (
              <HomeScreen onOpenOrders={() => setScreen("orders")} />
            )}
            {screen === "orders" && <OrdersScreen />}
            {screen === "alerts" && (
              <AlertsScreen
                unread={unread}
                onReadAll={() => setUnread(false)}
              />
            )}
            {screen === "me" && <ProfileScreen />}
          </BottomNavigation>
        </div>
        <div className="bnav-demo-panel">
          <label className="bnav-demo-switch">
            <input
              type="checkbox"
              role="switch"
              checked={hideOnScroll}
              aria-describedby={noteId}
              onChange={(event) => setHideOnScroll(event.target.checked)}
            />
            스크롤하면 탭 바 숨기기
          </label>
          <p id={noteId}>
            아래로 내리면 숨기고 위로 올리면 다시 보여요. 동작 줄이기를 켜 두면
            숨기지 않아요.
          </p>
          <ul>
            <li>같은 탭을 한 번 더 누르면 그 화면의 맨 위로 올라가요.</li>
            <li>화면마다 보던 위치를 기억해서 돌아오면 이어서 볼 수 있어요.</li>
          </ul>
          <p className="bnav-demo-note">
            예제라서 주소를 바꾸거나 주문을 넣지 않아요.
          </p>
        </div>
      </div>
    </div>
  );
}
