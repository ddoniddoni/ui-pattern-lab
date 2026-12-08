"use client";

import { CircleCheck, RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { StarRating } from "./component";

type Review = {
  id: string;
  name: string;
  stay: string;
  score: number;
  text: string;
};

const labels = [
  "아쉬웠어요",
  "그저 그랬어요",
  "괜찮았어요",
  "좋았어요",
  "다시 오고 싶어요",
];

// 예제 후기. 평균이 4.3점이 되도록 맞췄다.
const reviews: readonly Review[] = [
  {
    id: "dawn",
    name: "새벽산책",
    stay: "11월 숲속 별채",
    score: 5,
    text: "새벽에 물안개가 창밖으로 깔려서 한참 바라봤어요.",
  },
  {
    id: "firewood",
    name: "장작지기",
    stay: "11월 호숫가 방",
    score: 4.5,
    text: "장작 난로가 따뜻했고 밤하늘에 별이 정말 많았어요.",
  },
  {
    id: "attic",
    name: "다락방고양이",
    stay: "10월 다락방",
    score: 4,
    text: "조용해서 푹 잤어요. 다락 계단이 조금 가팔라요.",
  },
  {
    id: "soup",
    name: "호수소년",
    stay: "10월 숲속 별채",
    score: 4.5,
    text: "아침으로 나온 감자 수프가 오래 기억에 남아요.",
  },
  {
    id: "late",
    name: "늦은도착",
    stay: "9월 호숫가 방",
    score: 3.5,
    text: "경치는 좋은데 산길이 어두워서 해 지기 전에 도착하는 게 좋아요.",
  },
];

function average(list: readonly Review[]) {
  const sum = list.reduce((total, review) => total + review.score, 0);
  return Math.round((sum / list.length) * 10) / 10;
}

export default function StarRatingDemo() {
  const commentId = useId();
  const reviewsId = useId();
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string>();
  const [mine, setMine] = useState<Review | null>(null);
  const slider = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const list = mine ? [mine, ...reviews] : reviews;

  useEffect(() => {
    if (mine) done.current?.focus();
  }, [mine]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (score === 0) {
      setError("별점을 골라 주세요.");
      slider.current?.focus();
      return;
    }
    // 예제라서 서버로 보내지 않고 화면의 목록에만 더한다.
    setMine({
      id: "mine",
      name: "나",
      stay: "12월 숲속 별채",
      score,
      text: comment.trim() || "별점만 남겼어요.",
    });
  }

  function reset() {
    setMine(null);
    setScore(0);
    setComment("");
    setError(undefined);
    requestAnimationFrame(() => slider.current?.focus());
  }

  return (
    <section className="demo-surface rating-scene">
      <div className="rating-layout">
        <div className="rating-card">
          <p className="rating-eyebrow">물안개 산장 숙박 후기</p>
          <h2>숲속 별채에서 보낸 하룻밤은 어떠셨나요?</h2>
          <p className="rating-lead">12월 6일부터 1박, 어른 2명</p>
          {mine ? (
            <div
              className="rating-done"
              ref={done}
              tabIndex={-1}
              role="status"
            >
              <CircleCheck size={28} strokeWidth={2} aria-hidden />
              <p>후기를 남겼어요. 소중한 이야기 고마워요.</p>
              <StarRating
                readOnly
                label="내 별점"
                value={mine.score}
                labels={labels}
              />
              <small>예제라서 후기를 실제로 올리지 않아요.</small>
              <button type="button" onClick={reset}>
                <RotateCcw size={15} aria-hidden />
                처음부터 다시
              </button>
            </div>
          ) : (
            <>
              <form noValidate onSubmit={submit}>
                <StarRating
                  ref={slider}
                  label="별점"
                  value={score}
                  onChange={(next) => {
                    setScore(next);
                    setError(undefined);
                  }}
                  labels={labels}
                  hint="별의 왼쪽 절반을 누르면 반 개예요. 방향키로도 고를 수 있어요."
                  error={error}
                />
                <div className="rating-comment">
                  <label htmlFor={commentId}>
                    남기고 싶은 말 <span>(선택)</span>
                  </label>
                  <textarea
                    id={commentId}
                    rows={3}
                    maxLength={200}
                    value={comment}
                    placeholder="좋았던 점이나 다음 손님께 알려 줄 점"
                    onChange={(event) => setComment(event.target.value)}
                  />
                </div>
                <button type="submit" className="rating-submit">
                  후기 남기기
                </button>
              </form>
              <small className="rating-note">
                예제라서 후기를 실제로 올리지 않아요.
              </small>
            </>
          )}
        </div>
        <section
          className="rating-card rating-reviews"
          aria-labelledby={reviewsId}
        >
          <h2 id={reviewsId}>다른 손님 후기</h2>
          <div className="rating-average">
            <StarRating readOnly label="평균 별점" value={average(list)} />
            <small>후기 {list.length}개의 평균</small>
          </div>
          <ul className="rating-list">
            {list.map((review) => (
              <li key={review.id}>
                <div className="rating-review-head">
                  <b>{review.name}</b>
                  <small>{review.stay}</small>
                  {review.id === "mine" && <em>방금 남긴 후기</em>}
                </div>
                <StarRating
                  readOnly
                  label={
                    review.id === "mine"
                      ? "내 후기의 별점"
                      : `${review.name} 님의 별점`
                  }
                  value={review.score}
                />
                <p>{review.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
