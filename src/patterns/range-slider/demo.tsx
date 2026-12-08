"use client";

import { useState } from "react";
import { RangeSlider, type RangeValue } from "./component";

type Room = { id: string; name: string; price: number };

// 예제 객실과 1박 가격. 실제 예약 정보가 아니다.
const rooms: readonly Room[] = [
  { id: "attic-sky", name: "다락방 하늘", price: 68_000 },
  { id: "attic-star", name: "다락방 별빛", price: 74_000 },
  { id: "valley-1", name: "계곡방 1호", price: 92_000 },
  { id: "valley-2", name: "계곡방 2호", price: 98_000 },
  { id: "lake-east", name: "호숫가 방 동쪽", price: 118_000 },
  { id: "lake-west", name: "호숫가 방 서쪽", price: 124_000 },
  { id: "lake-south", name: "호숫가 방 남쪽", price: 132_000 },
  { id: "pine", name: "숲속 별채 소나무", price: 156_000 },
  { id: "birch", name: "숲속 별채 자작나무", price: 164_000 },
  { id: "stove", name: "장작 난로 별채", price: 188_000 },
  { id: "family", name: "가족 별채", price: 216_000 },
  { id: "mist", name: "물안개 독채", price: 248_000 },
];

const priceMin = 60_000;
const priceMax = 260_000;
const priceStep = 10_000;
const minGap = 20_000;
const bucketSize = 20_000;
const won = new Intl.NumberFormat("ko-KR");

function formatWon(value: number) {
  return `${won.format(value)}원`;
}

// 2만 원 구간마다 객실 수를 센다. 가장 높은 가격은 마지막 구간에 넣는다.
function countByBucket(list: readonly Room[]) {
  const counts = Array.from(
    { length: (priceMax - priceMin) / bucketSize },
    () => 0,
  );
  for (const room of list) {
    const index = Math.floor((room.price - priceMin) / bucketSize);
    counts[Math.min(counts.length - 1, index)] += 1;
  }
  return counts;
}

const histogram = countByBucket(rooms);

export default function RangeSliderDemo() {
  const [range, setRange] = useState<RangeValue>([100_000, 200_000]);
  const [low, high] = range;
  const matches = rooms.filter(
    (room) => room.price >= low && room.price <= high,
  );

  return (
    <section className="demo-surface range-scene">
      <div className="range-card">
        <p className="range-eyebrow">물안개 산장 객실 찾기</p>
        <h2>1박 가격으로 고르기</h2>
        <p className="range-lead">
          객실 {rooms.length}곳의 가격 분포를 보며 원하는 범위를 골라 보세요.
        </p>
        <RangeSlider
          label="1박 가격"
          min={priceMin}
          max={priceMax}
          step={priceStep}
          minGap={minGap}
          value={range}
          onChange={setRange}
          formatValue={formatWon}
          valueText={(value, thumb) =>
            `1박 ${thumb === 0 ? "최소" : "최대"} ${formatWon(value)}`
          }
          thumbLabels={["최소 가격", "최대 가격"]}
          unit="원"
          histogram={histogram}
          hint="손잡이를 끌거나 금액을 직접 입력해요."
        />
        <div className="range-result">
          <p className="range-count" aria-live="polite">
            {matches.length > 0 ? (
              <>
                객실 {rooms.length}곳 중 <b>{matches.length}곳</b>이 맞아요
              </>
            ) : (
              "이 가격대에 맞는 객실이 없어요"
            )}
          </p>
          {matches.length > 0 ? (
            <ul className="range-rooms" aria-label="가격대에 맞는 객실">
              {matches.map((room) => (
                <li key={room.id}>
                  <span>{room.name}</span>
                  <span>{formatWon(room.price)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="range-empty">범위를 조금 넓혀 보세요.</p>
          )}
        </div>
        <small className="range-note">
          예제 객실과 가격이라 실제로 예약하지 않아요.
        </small>
      </div>
    </section>
  );
}
