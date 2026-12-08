"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { LoadMoreList } from "./component";

type Review = {
  id: string;
  name: string;
  room: string;
  nights: number;
  rating: number;
  date: string;
  dateLabel: string;
  excerpt: string;
  body: readonly string[];
};

type View =
  { kind: "list"; returnTo: string | null } | { kind: "detail"; id: string };

const total = 40;
const firstPage = 20;
const pageSize = 10;
const delay = 600;
const day = 24 * 60 * 60 * 1000;
// 기준일 2026년 12월 8일. 실제 시계를 읽지 않으므로
// 서버와 브라우저가 같은 날짜를 그린다.
const today = Date.UTC(2026, 11, 8);

const guests = [
  "김하늘",
  "이도윤",
  "박서연",
  "최민재",
  "정지우",
  "한윤서",
  "오태오",
  "윤나린",
  "강현우",
  "서소담",
  "조예준",
  "임다인",
];
const rooms = ["숲 쪽 방", "계곡 쪽 방", "다락방", "별채"];
const openings = [
  "새벽에 창을 열자 골짜기 가득 물안개가 깔려 있었어요.",
  "체크인할 때 사장님이 장작 난로 쓰는 법을 차근차근 알려 주셨어요.",
  "계곡 물소리가 방 안까지 들려서 오랜만에 푹 잤어요.",
  "다락방 천창으로 별이 잘 보여서 아이가 무척 좋아했어요.",
  "조식으로 나온 감자전과 산나물 비빔밥이 정말 맛있었어요.",
  "주차장에서 산장까지 오르는 길이 조금 가파르지만 금방이에요.",
  "비 오는 날 묵었는데 툇마루에 앉아 빗소리를 듣는 시간이 좋았어요.",
  "방은 아담하지만 침구가 깨끗하고 바닥이 따뜻했어요.",
];
const middles = [
  "산책로 지도를 챙겨 주셔서 아침 일찍 전망대까지 다녀왔어요.",
  "공용 부엌에 차와 커피가 넉넉히 준비되어 있었어요.",
  "저녁에는 마당 화로에서 고구마를 구워 먹었어요.",
  "와이파이는 약하지만 오히려 휴대폰을 덜 보게 되더라고요.",
  "욕실 온수가 잘 나오고 수건도 넉넉했어요.",
  "밤에는 꽤 쌀쌀하니 두꺼운 겉옷을 챙기세요.",
];
const closings = [
  "다음에는 단풍철에 다시 오고 싶어요.",
  "부모님을 모시고 한 번 더 올 생각이에요.",
  "조용히 쉬고 싶은 분께 추천해요.",
  "겨울에 눈 쌓인 풍경도 보고 싶어요.",
  "친구들에게 벌써 소개했어요.",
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

function ratingFrom(roll: number) {
  if (roll < 0.15) return 3;
  if (roll < 0.5) return 4;
  return 5;
}

// 최신 후기가 먼저 오도록 순번이 클수록 오래전에 쓴 후기로 만든다.
function reviewAt(index: number): Review {
  const random = seeded(20261208 + index * 7919);
  const pick = <T,>(list: readonly T[]) =>
    list[Math.floor(random() * list.length)];
  const name = pick(guests);
  const room = pick(rooms);
  const nights = 1 + Math.floor(random() * 3);
  const rating = ratingFrom(random());
  const daysAgo = index * 2 + 1 + Math.floor(random() * 2);
  const written = new Date(today - daysAgo * day);
  const opening = pick(openings);
  const middle = pick(middles);
  const closing = pick(closings);
  return {
    id: `review-${index + 1}`,
    name,
    room,
    nights,
    rating,
    date: written.toISOString().slice(0, 10),
    dateLabel: `${written.getUTCMonth() + 1}월 ${written.getUTCDate()}일`,
    excerpt: `${opening} ${middle}`,
    body: [opening, `${middle} ${closing}`],
  };
}

const reviews = Array.from({ length: total }, (_, index) => reviewAt(index));
const reviewById = new Map(reviews.map((review) => [review.id, review]));

function ReviewCard({
  review,
  onOpen,
}: {
  review: Review;
  onOpen: (id: string) => void;
}) {
  return (
    <article className="lodge-review">
      <div className="lodge-review-head">
        <span className="lodge-review-avatar" aria-hidden>
          {review.name.slice(1, 2)}
        </span>
        <p className="lodge-review-who">
          <strong>{review.name}</strong>
          <span>
            {review.room}, {review.nights}박
          </span>
        </p>
        <p className="lodge-review-score">
          <span aria-hidden>★ {review.rating}.0</span>
          <span className="load-more-sr">별점 5점 중 {review.rating}점</span>
        </p>
      </div>
      <p className="lodge-review-text">{review.excerpt}</p>
      <div className="lodge-review-foot">
        <time dateTime={review.date}>{review.dateLabel}</time>
        <button
          type="button"
          className="lodge-review-open"
          data-review-id={review.id}
          aria-label={`${review.name}님 후기 자세히 보기`}
          onClick={() => onOpen(review.id)}
        >
          자세히 보기
        </button>
      </div>
    </article>
  );
}

function ReviewDetail({
  review,
  count,
  titleRef,
  onBack,
}: {
  review: Review;
  count: number;
  titleRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
}) {
  const titleId = useId();
  const meta = [
    review.room,
    `${review.nights}박`,
    `${review.dateLabel} 작성`,
    `별점 5점 중 ${review.rating}점`,
  ].join(", ");
  return (
    <article className="lodge-detail" aria-labelledby={titleId}>
      <button type="button" className="lodge-detail-back" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden />
        목록으로
      </button>
      <h3 ref={titleRef} id={titleId} tabIndex={-1}>
        {review.name}님의 후기
      </h3>
      <p className="lodge-detail-meta">{meta}</p>
      <div className="lodge-detail-body">
        {review.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <p className="lodge-detail-note">
        목록으로 돌아가면 불러온 후기 {count}개와 보던 자리를 그대로 보여 줘요.
      </p>
    </article>
  );
}

export default function LoadMoreListDemo() {
  const [count, setCount] = useState(firstPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [auto, setAuto] = useState(false);
  const [slow, setSlow] = useState(true);
  const [failNext, setFailNext] = useState(false);
  const [view, setView] = useState<View>({ kind: "list", returnTo: null });
  // 상세 화면으로 갈 때 남긴 목록의 스크롤 위치. 돌아오면 이 자리로 간다.
  const [savedTop, setSavedTop] = useState(0);
  const lastTop = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const listArea = useRef<HTMLDivElement>(null);
  const detailTitle = useRef<HTMLHeadingElement>(null);
  const detail = view.kind === "detail" ? reviewById.get(view.id) : undefined;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // 상세를 열면 제목으로, 돌아오면 눌렀던 자세히 보기 버튼으로 포커스를 옮긴다.
  // 목록이 스크롤 위치를 먼저 되돌리므로 포커스는 화면을 움직이지 않게 한다.
  useEffect(() => {
    if (view.kind === "detail") {
      detailTitle.current?.focus();
      return;
    }
    if (view.returnTo === null) return;
    const selector = `[data-review-id="${view.returnTo}"]`;
    const button = listArea.current?.querySelector<HTMLElement>(selector);
    button?.focus({ preventScroll: true });
  }, [view]);

  function finish(fail: boolean) {
    timer.current = undefined;
    setLoading(false);
    if (fail) {
      setError(true);
      setFailNext(false);
      return;
    }
    setCount((value) => Math.min(value + pageSize, total));
  }

  // 예제라서 서버에 묻지 않고 정해 둔 시간 뒤에 다음 묶음을 보여 준다.
  function loadMore() {
    if (timer.current !== undefined || count >= total) return;
    const fail = failNext;
    setError(false);
    if (!slow) {
      finish(fail);
      return;
    }
    setLoading(true);
    timer.current = window.setTimeout(() => finish(fail), delay);
  }

  function openReview(id: string) {
    setSavedTop(lastTop.current);
    setView({ kind: "detail", id });
  }

  function rememberTop(top: number) {
    lastTop.current = top;
  }

  return (
    <section className="demo-surface load-more-scene">
      <div className="load-more-demo-card">
        <p className="load-more-demo-eyebrow">물안개 산장</p>
        <h2>숙박 후기</h2>
        <p className="load-more-demo-lead">
          처음에는 후기 {firstPage}개를 보여 주고, 더 보기를 누를 때마다{" "}
          {pageSize}개씩 더 불러와요. 후기를 열었다 돌아와도 불러온 개수와 보던
          자리는 그대로예요.
        </p>
        <fieldset className="load-more-demo-settings">
          <legend>데모 설정</legend>
          <label>
            <input
              type="checkbox"
              checked={slow}
              onChange={(event) => setSlow(event.target.checked)}
            />
            0.6초 지연
          </label>
          <label>
            <input
              type="checkbox"
              checked={failNext}
              onChange={(event) => setFailNext(event.target.checked)}
            />
            다음 불러오기 한 번 실패
          </label>
        </fieldset>
        <div ref={listArea}>
          {detail ? (
            <ReviewDetail
              review={detail}
              count={count}
              titleRef={detailTitle}
              onBack={() => setView({ kind: "list", returnTo: detail.id })}
            />
          ) : (
            <LoadMoreList
              label="물안개 산장 후기"
              itemName="후기"
              items={reviews.slice(0, count)}
              total={total}
              loading={loading}
              error={error}
              onLoadMore={loadMore}
              auto={auto}
              onAutoChange={setAuto}
              renderItem={(review) => (
                <ReviewCard review={review} onOpen={openReview} />
              )}
              initialScrollTop={savedTop}
              onScrollTopChange={rememberTop}
            />
          )}
        </div>
        <small className="load-more-demo-note">
          예제 데이터라서 실제 서버에 요청하지 않아요. 후기와 불러온 개수는 이
          화면 안에서만 바뀌어요.
        </small>
      </div>
    </section>
  );
}
