"use client";

import { useEffect, useRef } from "react";
import { TableOfContents } from "./component";
import { scrollTopFor, type TocSection } from "./reading-position";

type Chapter = TocSection & { paragraphs: readonly string[] };

// 예제 안내문. 실제 산장 규정이 아니다.
const chapters: readonly Chapter[] = [
  {
    id: "stay-checkin",
    title: "체크인과 체크아웃",
    level: 1,
    paragraphs: [
      "체크인은 오후 3시부터 밤 9시까지, 체크아웃은 오전 11시까지예요. 늦게 도착하면 미리 산장에 알려 주세요.",
      "안내동에서 예약자 이름과 휴대폰 번호 뒷자리를 확인한 뒤 객실 열쇠와 산책 지도를 드려요.",
    ],
  },
  {
    id: "stay-early",
    title: "이른 체크인과 짐 보관",
    level: 2,
    paragraphs: [
      "앞 손님이 없는 날에는 오후 1시부터 들어갈 수 있어요. 전날 저녁 문자로 가능 여부를 알려 드려요.",
      "객실이 준비되지 않았다면 안내동 짐 보관실에 짐을 맡기고 먼저 산책을 다녀와도 돼요.",
    ],
  },
  {
    id: "stay-room",
    title: "객실",
    level: 1,
    paragraphs: [
      "모든 객실은 계곡 쪽으로 창이 나 있고, 바닥 난방과 개별 냉방기를 갖추고 있어요.",
      "객실 안에서는 금연이며 불을 쓰는 조리 기구는 쓸 수 없어요.",
    ],
  },
  {
    id: "stay-amenities",
    title: "비품과 침구",
    level: 2,
    paragraphs: [
      "수건은 한 사람에 두 장씩, 칫솔과 치약은 안내동에서 따로 드려요. 일회용품을 줄이려고 객실에는 두지 않아요.",
      "추가 이불과 베개는 객실 붙박이장에 있어요. 아기 침대가 필요하면 예약할 때 알려 주세요.",
    ],
  },
  {
    id: "stay-quiet",
    title: "조용한 시간",
    level: 2,
    paragraphs: [
      "밤 10시부터 아침 7시까지는 이웃 객실을 위해 마당과 복도에서 목소리를 낮춰 주세요.",
    ],
  },
  {
    id: "stay-meal",
    title: "식사",
    level: 1,
    paragraphs: [
      "식당은 안내동 2층에 있어요. 알레르기가 있으면 체크인할 때 알려 주시면 재료를 바꿔 드려요.",
    ],
  },
  {
    id: "stay-breakfast",
    title: "아침 식사",
    level: 2,
    paragraphs: [
      "아침 7시 30분부터 9시 30분까지 산나물 비빔밥과 누룽지, 제철 과일을 차려 드려요.",
      "일찍 떠나는 손님에게는 전날 밤까지 신청하면 주먹밥 도시락을 준비해 드려요.",
    ],
  },
  {
    id: "stay-dinner",
    title: "저녁 바비큐",
    level: 2,
    paragraphs: [
      "저녁 6시부터 9시까지 마당 바비큐장을 쓸 수 있어요. 숯과 그릴은 한 팀에 한 번 준비해 드려요.",
      "비가 오면 지붕이 있는 정자로 자리를 옮겨요. 바람이 세면 안전을 위해 문을 닫아요.",
    ],
  },
  {
    id: "stay-walk",
    title: "주변 산책",
    level: 1,
    paragraphs: [
      "산장 뒤 물안개 계곡길은 왕복 40분이에요. 아침 6시 무렵에는 계곡 위로 물안개가 피어올라요.",
      "전망대까지 가는 능선길은 왕복 1시간 30분이고 해가 지면 길이 어두워 오후 5시 전에 출발하길 권해요.",
      "산책 지도와 손전등은 안내동에서 빌릴 수 있어요. 산길에서는 휴대폰 신호가 약할 수 있어요.",
    ],
  },
  {
    id: "stay-refund",
    title: "환불 규정",
    level: 1,
    paragraphs: [
      "이용 7일 전까지 취소하면 전액, 3일 전까지는 절반을 돌려 드려요. 그 뒤에는 환불이 어려워요.",
    ],
  },
];

const sections: readonly TocSection[] = chapters.map(
  ({ id, title, level }) => ({ id, title, level }),
);
const chapterIds = new Set(chapters.map((chapter) => chapter.id));

// 주소의 해시는 독립 데모 페이지에서만 바꾼다. 카탈로그 상세 페이지에
// 끼워 넣었을 때는 사이트의 주소와 분류 이동 해시를 건드리지 않는다.
function onStandalonePage() {
  return (
    window.parent === window && location.pathname === "/demos/table-of-contents"
  );
}

function writeHash(id: string) {
  if (!onStandalonePage()) return;
  const url = new URL(location.href);
  url.hash = id;
  history.replaceState(history.state, "", url);
}

function hashedChapter() {
  if (!onStandalonePage()) return undefined;
  const id = location.hash.slice(1);
  return chapterIds.has(id) ? id : undefined;
}

export default function TableOfContentsDemo() {
  const scroller = useRef<HTMLDivElement>(null);

  // 독립 데모를 해시와 함께 열면 그 절에서 읽기 시작한다.
  useEffect(() => {
    const root = scroller.current;
    const id = hashedChapter();
    const heading = id ? document.getElementById(id) : null;
    if (root && heading) root.scrollTo({ top: scrollTopFor(root, heading) });
  }, []);

  return (
    <section className="demo-surface toc-scene">
      <div className="toc-card">
        <p className="toc-eyebrow">물안개 산장</p>
        <h2>이용 안내</h2>
        <TableOfContents
          label="이용 안내 목차"
          sections={sections}
          scrollRoot={scroller}
          onNavigate={writeHash}
        >
          <div
            ref={scroller}
            className="toc-doc"
            role="region"
            aria-label="이용 안내 본문"
            tabIndex={0}
          >
            {chapters.map((chapter) => {
              const Heading = chapter.level === 1 ? "h3" : "h4";
              return (
                <div key={chapter.id} className="toc-chapter">
                  <Heading id={chapter.id} tabIndex={-1}>
                    {chapter.title}
                  </Heading>
                  {chapter.paragraphs.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
              );
            })}
            <small className="toc-note">
              예제 안내문이라 실제 산장 규정과 달라요.
            </small>
          </div>
        </TableOfContents>
      </div>
    </section>
  );
}
