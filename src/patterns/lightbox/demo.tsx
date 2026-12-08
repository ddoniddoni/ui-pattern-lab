"use client";

import { useState } from "react";
import { Lightbox, type LightboxImage } from "./component";
import { CabinPhoto, type CabinPhotoId } from "./photos";

const photos: readonly { id: CabinPhotoId; alt: string }[] = [
  { id: "dawn-lake", alt: "새벽 호수 위로 물안개가 낮게 깔린 풍경" },
  { id: "cabin-mist", alt: "물안개 속에서 창마다 불이 켜진 통나무 산장" },
  { id: "birch-path", alt: "산장으로 이어지는 자작나무 숲길" },
  { id: "pier", alt: "잔잔한 호수로 뻗은 나무 선착장과 작은 배" },
  { id: "ridge-sunrise", alt: "단풍 든 능선 너머로 해가 떠오르는 아침" },
  { id: "campfire", alt: "해 질 녘 마당에 피운 모닥불과 나무 의자 두 개" },
  { id: "night-sky", alt: "산장 지붕 위로 별이 가득한 밤하늘과 초승달" },
  { id: "snow-cabin", alt: "눈 덮인 산장 지붕 아래로 고드름이 맺힌 겨울" },
];

// 사진은 외부 이미지 없이 코드 안의 SVG로 그린다.
const images: LightboxImage[] = photos.map(({ id, alt }) => ({
  id,
  alt,
  render: () => <CabinPhoto id={id} />,
}));

export default function LightboxDemo() {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  return (
    <section className="demo-surface lightbox-scene">
      <div className="lightbox-card">
        <p className="lightbox-eyebrow">물안개 산장</p>
        <h2>산장 사진첩</h2>
        <p className="lightbox-lead">
          사진을 누르면 크게 열려요. 버튼이나 좌우 방향키, 손가락으로 밀어
          넘기고 Esc를 누르거나 아래로 끌어 닫아요.
        </p>
        <Lightbox
          label="산장 사진첩"
          images={images}
          index={index}
          onIndexChange={setIndex}
          open={open}
          onOpenChange={setOpen}
        />
        <small className="lightbox-note">
          예제라서 사진을 외부에서 불러오지 않고 코드로 그렸어요.
        </small>
      </div>
    </section>
  );
}
