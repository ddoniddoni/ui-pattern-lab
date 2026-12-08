"use client";

import { useId, useState, type CSSProperties } from "react";
import { colorName, contrastRatio, formatRatio, hexToHsv } from "./color";
import { ColorPicker, type ColorSwatch } from "./component";

// 골목 인쇄소가 갖춘 스티커 잉크 견본. 실제 주문 정보가 아니다.
const swatches: readonly ColorSwatch[] = [
  { value: "#F2C14E", name: "해바라기 노랑" },
  { value: "#E4572E", name: "주홍" },
  { value: "#C2457A", name: "자두" },
  { value: "#2E5BB8", name: "쪽빛" },
  { value: "#2F7D5B", name: "솔잎" },
  { value: "#1F2430", name: "먹색" },
  { value: "#F4EFE6", name: "미색" },
];

const inks = [
  { id: "black", value: "#000000", name: "검정 글자" },
  { id: "white", value: "#FFFFFF", name: "흰 글자" },
] as const;

type InkId = (typeof inks)[number]["id"];

const recentLimit = 5;
const swatchValues = new Set(swatches.map((swatch) => swatch.value));

// 새로 확정한 색을 맨 앞에 둔다. 견본에 이미 있는 색은 넣지 않는다.
function remember(list: readonly string[], color: string) {
  if (swatchValues.has(color)) return list;
  const rest = list.filter((item) => item !== color);
  return [color, ...rest].slice(0, recentLimit);
}

function stickerStyle(background: string, ink: string) {
  return { "--sticker": background, "--sticker-ink": ink } as CSSProperties;
}

export default function ColorPickerDemo() {
  const inkName = useId();
  const [color, setColor] = useState("#F2C14E");
  const [inkId, setInkId] = useState<InkId>("black");
  const [recent, setRecent] = useState<readonly string[]>([]);
  const options = inks.map((ink) => ({
    ...ink,
    ratio: contrastRatio(color, ink.value),
  }));
  const best = options[0].ratio >= options[1].ratio ? "black" : "white";
  const ink = options.find((option) => option.id === inkId) ?? options[0];

  return (
    <section className="demo-surface color-scene">
      <div className="color-card">
        <div className="color-intro">
          <p className="color-eyebrow">골목 인쇄소 스티커 주문</p>
          <h2>원형 스티커 배경색 고르기</h2>
          <p className="color-lead">
            가게 이름이 잘 읽히도록 배경색과 글자색을 함께 정해요.
          </p>
        </div>
        <figure className="color-preview">
          <div
            className="color-sticker"
            style={stickerStyle(color, ink.value)}
            aria-hidden
          >
            <b>골목 인쇄소</b>
            <small>정성껏 찍어요</small>
          </div>
          <figcaption>
            <b>지름 6cm 원형 스티커</b>
            <span>
              배경 {color} {colorName(hexToHsv(color))}
            </span>
            <span>
              {ink.name} 대비 {formatRatio(ink.ratio)}
            </span>
          </figcaption>
        </figure>
        <fieldset className="color-inks">
          <legend>글자색</legend>
          {options.map((option) => {
            const recommended = option.id === best;
            const ratio = formatRatio(option.ratio);
            const name = `${option.name}, 대비 ${ratio}`;
            return (
              <label key={option.id} className="color-ink">
                <input
                  type="radio"
                  name={inkName}
                  value={option.id}
                  checked={option.id === inkId}
                  aria-label={recommended ? `${name}, 추천` : name}
                  onChange={() => setInkId(option.id)}
                />
                <span
                  className="color-ink-sample"
                  style={stickerStyle(color, option.value)}
                  aria-hidden
                >
                  가
                </span>
                <span className="color-ink-name">{option.name}</span>
                <span className="color-ink-ratio">대비 {ratio}</span>
                {recommended && <em>추천</em>}
              </label>
            );
          })}
        </fieldset>
        <ColorPicker
          label="스티커 배경색"
          value={color}
          onChange={setColor}
          onCommit={(next) => setRecent((list) => remember(list, next))}
          swatches={swatches}
          recent={recent}
          textColor={ink}
          hint="영역을 끌거나 HEX 값을 입력해요."
        />
        <small className="color-note">
          예제라서 실제로 주문하지 않아요. 최근 색은 이 화면에서만 기억해요.
        </small>
      </div>
    </section>
  );
}
