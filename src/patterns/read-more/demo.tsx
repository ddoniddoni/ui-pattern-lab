"use client";

import { useId, useState } from "react";
import { ReadMore } from "./component";

type Review = {
  id: string;
  name: string;
  stay: string;
  date: string;
  text: string;
};

// 예제 후기. 작성자와 내용은 모두 지어낸 것이다. 박도윤 님 후기는 어느
// 너비에서도 세 줄을 넘지 않고, 최윤아 님 후기는 넓은 화면에서 두 줄이지만
// 좁은 화면에서는 세 줄을 넘는다.
const reviews: readonly Review[] = [
  {
    id: "haneul",
    name: "김하늘",
    stay: "숲속 별채, 2박",
    date: "12월 5일",
    text: "도착한 날 저녁부터 비가 내려서 걱정했는데, 덕분에 다음 날 새벽 계곡 위로 물안개가 가득 피어올랐어요. 창가 의자에 앉아 따뜻한 보리차를 마시며 한 시간 넘게 바라봤습니다. 별채는 바닥 난방이 고르게 들어와 발이 늘 따뜻했고 이불도 보송보송했어요. 아침으로 나온 산나물 비빔밥과 누룽지는 간이 슴슴해서 아이도 잘 먹었어요. 체크아웃하면서 사장님이 산책 지도를 주셨는데, 계곡길 끝 전망대에서 본 단풍이 이번 여행에서 가장 기억에 남아요.",
  },
  {
    id: "doyun",
    name: "박도윤",
    stay: "호숫가 방, 1박",
    date: "12월 2일",
    text: "조용하고 깨끗했어요. 다음에 또 올게요.",
  },
  {
    id: "seojin",
    name: "이서진",
    stay: "다락방, 2박",
    date: "11월 28일",
    text: "다락방은 천장이 낮은 대신 지붕 창으로 밤하늘이 그대로 보여요. 둘째 날 밤에는 구름이 걷혀서 누운 채로 별을 셌습니다. 다만 다락 계단이 가팔라서 짐이 많다면 큰 가방은 아래층 짐 보관함에 두는 게 좋아요. 산길이 꽤 어두우니 해 지기 전에 도착하길 권해요. 안내동에서 손전등을 빌려주시니 밤 산책을 할 분은 꼭 챙기세요. 공용 주방에 원두와 드립 도구가 있어서 아침마다 커피를 내려 마신 것도 좋았어요.",
  },
  {
    id: "yuna",
    name: "최윤아",
    stay: "숲속 별채, 1박",
    date: "11월 21일",
    text: "장작 난로 앞에서 마신 유자차가 정말 따뜻했어요. 밤하늘에 별이 많아서 마당에 한참 서 있었고, 아침에는 창밖 새소리에 저절로 눈이 떠졌어요. 또 올게요.",
  },
  {
    id: "minho",
    name: "정민호",
    stay: "호숫가 방, 3박",
    date: "11월 14일",
    text: "혼자 글을 쓰려고 사흘을 묵었어요. 호숫가 방은 책상이 창을 향해 있어서 오후 내내 물빛이 바뀌는 걸 보며 일할 수 있었습니다. 와이파이는 느린 편이지만 오히려 집중하기 좋았어요. 저녁에는 마당 바비큐장에서 다른 손님들과 고구마를 구워 나눠 먹었고, 사장님이 들려주신 산장 옛이야기도 재미있었어요. 마지막 날 아침에는 호수 둘레길을 한 바퀴 걸었는데 사십 분 정도 걸리고 길이 평평해서 누구나 걷기 좋아요.",
  },
];

export default function ReadMoreDemo() {
  const titleId = useId();
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());

  function change(id: string, expanded: boolean) {
    setOpen((current) => {
      const next = new Set(current);
      if (expanded) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <section className="demo-surface readmore-scene">
      <div className="readmore-card">
        <p className="readmore-eyebrow">물안개 산장</p>
        <h2 id={titleId}>숙박 후기</h2>
        <p className="readmore-lead">
          긴 후기는 세 줄까지만 보여 드려요. 더 보기를 누르면 끝까지 읽을 수
          있어요.
        </p>
        <ul className="readmore-list" aria-labelledby={titleId}>
          {reviews.map((review) => {
            const nameId = `${titleId}-${review.id}`;
            return (
              <li key={review.id}>
                <article className="readmore-review" aria-labelledby={nameId}>
                  <div className="readmore-head">
                    <h3 id={nameId}>{review.name}</h3>
                    <small>{review.stay}</small>
                    <small>{review.date} 작성</small>
                  </div>
                  <ReadMore
                    label={`${review.name} 님 후기`}
                    expanded={open.has(review.id)}
                    onExpandedChange={(expanded) => change(review.id, expanded)}
                  >
                    <p>{review.text}</p>
                  </ReadMore>
                </article>
              </li>
            );
          })}
        </ul>
        <small className="readmore-note">
          예제 후기라 실제 손님이 남긴 글이 아니에요.
        </small>
      </div>
    </section>
  );
}
