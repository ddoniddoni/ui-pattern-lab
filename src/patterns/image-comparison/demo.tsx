"use client";

import {
  Columns2,
  FoldHorizontal,
  FoldVertical,
  Rows2,
  Snowflake,
  Sun,
  Trees,
} from "lucide-react";
import { useState } from "react";
import { ImageComparison } from "./component";
import "./image-comparison.css";

const summer = {
  src: "/lodge-summer.webp",
  label: "여름",
  description: "초록 지붕과 들꽃이 햇살을 받고 호수에 산장이 비칩니다.",
  icon: <Sun aria-hidden />,
};
const winter = {
  src: "/lodge-winter.webp",
  label: "겨울",
  description:
    "지붕과 소나무에 눈이 쌓이고 푸른 호수 위에 주황빛 창문이 비칩니다.",
  icon: <Snowflake aria-hidden />,
};

export default function ImageComparisonDemo() {
  const [split, setSplit] = useState(50);
  const [vertical, setVertical] = useState(false);
  const Center = vertical ? FoldVertical : FoldHorizontal;

  return (
    <section className="demo-surface seasons-scene">
      <div className="seasons-card">
        <ImageComparison
          label="물안개 산장 계절 비교"
          first={summer}
          second={winter}
          vertical={vertical}
          value={split}
          onChange={setSplit}
        />
        <div className="seasons-controls">
          <h2>
            <Trees size={21} aria-hidden />
            물안개 산장
          </h2>
          <div role="group" aria-label="비교 방향">
            <button
              type="button"
              aria-pressed={!vertical}
              onClick={() => setVertical(false)}
            >
              <Columns2 aria-hidden />
              좌우
            </button>
            <button
              type="button"
              aria-pressed={vertical}
              onClick={() => setVertical(true)}
            >
              <Rows2 aria-hidden />
              상하
            </button>
          </div>
          <button
            className="seasons-center"
            type="button"
            onClick={() => setSplit(50)}
          >
            <Center aria-hidden />
            반반 보기
          </button>
        </div>
      </div>
    </section>
  );
}
