"use client";

import { CircleCheck } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Carousel, useReducedMotion } from "./component";

type Room = {
  id: "attic" | "ondol" | "twin" | "family";
  name: string;
  guests: number;
  price: number;
  description: string;
};

// 객실 그림은 외부 사진 없이 코드 안의 SVG로 그린다.
const rooms: Room[] = [
  {
    id: "attic",
    name: "안개창 다락방",
    guests: 2,
    price: 99000,
    description:
      "둥근 창으로 안개 낀 산이 보이고 기울어진 천장 아래 침대가 놓인 다락방",
  },
  {
    id: "ondol",
    name: "호숫가 온돌방",
    guests: 4,
    price: 128000,
    description: "넓은 창 아래 낮은 상과 바닥 이불이 놓인 온돌방",
  },
  {
    id: "twin",
    name: "자작나무 트윈",
    guests: 2,
    price: 115000,
    description: "가운데 긴 창을 사이에 두고 침대 두 개가 놓인 객실",
  },
  {
    id: "family",
    name: "별빛 가족실",
    guests: 6,
    price: 186000,
    description: "창 두 개와 큰 침대, 둥근 깔개와 조명이 있는 가족실",
  },
];

const won = new Intl.NumberFormat("ko-KR");
const interval = 5000;

function windowShape(room: Room["id"]) {
  switch (room) {
    case "attic":
      return <circle cx="104" cy="80" r="46" />;
    case "ondol":
      return <rect x="28" y="30" width="170" height="84" rx="6" />;
    case "twin":
      return <rect x="124" y="22" width="72" height="108" rx="36" />;
    case "family":
      return (
        <>
          <rect x="24" y="30" width="72" height="88" rx="6" />
          <rect x="108" y="30" width="72" height="88" rx="6" />
        </>
      );
  }
}

const sunAt = {
  attic: [124, 54],
  ondol: [160, 52],
  twin: [172, 50],
  family: [146, 52],
} as const;

function Bed({ x, width }: { x: number; width: number }) {
  return (
    <>
      <rect
        className="room-wood"
        x={x + 8}
        y="100"
        width={width - 16}
        height="36"
        rx="8"
      />
      <rect
        className="room-linen"
        x={x}
        y="126"
        width={width}
        height="26"
        rx="8"
      />
      <rect
        className="room-cover"
        x={x + width * 0.28}
        y="122"
        width={width * 0.72}
        height="32"
        rx="8"
      />
      <rect
        className="room-linen"
        x={x + 8}
        y="114"
        width={width * 0.22}
        height="14"
        rx="6"
      />
    </>
  );
}

function furniture(room: Room["id"]): ReactNode {
  switch (room) {
    case "attic":
      return (
        <>
          <path className="room-wood" d="M176 0H320V70Z" />
          <Bed x={186} width={124} />
        </>
      );
    case "ondol":
      return (
        <>
          <rect
            className="room-wood"
            x="58"
            y="144"
            width="84"
            height="8"
            rx="3"
          />
          <rect className="room-wood" x="66" y="150" width="6" height="14" />
          <rect className="room-wood" x="128" y="150" width="6" height="14" />
          <rect
            className="room-linen"
            x="198"
            y="150"
            width="110"
            height="16"
            rx="6"
          />
          <rect
            className="room-cover"
            x="222"
            y="146"
            width="86"
            height="20"
            rx="6"
          />
          <rect
            className="room-linen"
            x="202"
            y="142"
            width="24"
            height="10"
            rx="4"
          />
        </>
      );
    case "twin":
      return (
        <>
          <Bed x={12} width={102} />
          <Bed x={206} width={102} />
        </>
      );
    case "family":
      return (
        <>
          <ellipse
            className="room-cover"
            cx="104"
            cy="176"
            rx="64"
            ry="12"
            opacity="0.5"
          />
          <rect className="room-wood" x="250" y="0" width="2" height="34" />
          <circle className="room-lamp" cx="251" cy="40" r="9" />
          <Bed x={192} width={120} />
        </>
      );
  }
}

function RoomArt({ room }: { room: Room }) {
  const clip = useId();
  const [sunX, sunY] = sunAt[room.id];
  return (
    <svg
      className="room-art"
      data-room={room.id}
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`${room.description} 그림`}
    >
      <defs>
        <clipPath id={clip}>{windowShape(room.id)}</clipPath>
      </defs>
      <rect className="room-wall" width="320" height="200" />
      <g clipPath={`url(#${clip})`}>
        <rect className="room-sky" width="320" height="200" />
        <circle className="room-sun" cx={sunX} cy={sunY} r="9" />
        <path
          className="room-far"
          d="M0 104L56 62L104 90L164 46L236 94L320 66V200H0Z"
        />
        <path
          className="room-near"
          d="M0 124L74 92L146 118L226 86L320 116V200H0Z"
        />
        <g className="room-mist">
          <ellipse cx="80" cy="108" rx="96" ry="9" />
          <ellipse cx="214" cy="100" rx="84" ry="7" />
        </g>
      </g>
      <g className="room-frame">{windowShape(room.id)}</g>
      <rect className="room-floor" y="150" width="320" height="50" />
      {furniture(room.id)}
    </svg>
  );
}

export default function CarouselDemo() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [picked, setPicked] = useState<string>();
  const reduced = useReducedMotion();
  const hintId = useId();
  const room = rooms[index];

  const slides = rooms.map((item) => ({
    id: item.id,
    content: (
      <>
        <RoomArt room={item} />
        <div className="room-info">
          <h3>{item.name}</h3>
          <dl>
            <div>
              <dt>인원</dt>
              <dd>최대 {item.guests}명</dd>
            </div>
            <div>
              <dt>가격</dt>
              <dd>1박 {won.format(item.price)}원</dd>
            </div>
          </dl>
        </div>
      </>
    ),
  }));

  return (
    <section className="demo-surface carousel-scene">
      <div className="carousel-card">
        <p className="carousel-eyebrow">물안개 산장 예약</p>
        <h2>객실 둘러보기</h2>
        <Carousel
          label="객실 사진"
          slides={slides}
          index={index}
          onIndexChange={setIndex}
          autoplay={autoplay}
          interval={interval}
        />
        <div className="carousel-options">
          <label className="carousel-switch">
            <input
              type="checkbox"
              checked={autoplay}
              aria-describedby={hintId}
              onChange={(event) => setAutoplay(event.target.checked)}
            />
            자동으로 넘기기
          </label>
          <p id={hintId} className="carousel-hint">
            {autoplay && reduced
              ? "동작 줄이기 설정이 켜져 있어 자동으로 넘기지 않아요."
              : "켜면 5초마다 다음 객실로 넘어가요. 사진에 마우스를 올리거나 포커스가 들어오면 잠시 멈춰요."}
          </p>
        </div>
        <button
          type="button"
          className="carousel-choose"
          onClick={() => setPicked(room.name)}
        >
          {room.name} 고르기
        </button>
        <p className="carousel-picked" role="status">
          {picked && (
            <>
              <CircleCheck aria-hidden />
              고른 객실: {picked}
            </>
          )}
        </p>
        <small className="carousel-note">
          예제라서 실제로 예약하지 않아요. 객실 그림은 외부 사진 없이 코드로
          그렸어요.
        </small>
      </div>
    </section>
  );
}
