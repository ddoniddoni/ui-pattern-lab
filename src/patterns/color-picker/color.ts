/** 색상(0에서 359도), 채도와 밝기(0에서 100%). 모두 정수로 다룬다. */
export type Hsv = { h: number; s: number; v: number };

/** WCAG가 본문 글자에 요구하는 최소 대비 */
export const minContrast = 4.5;

const hexDigits = /^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const hueNames = [
  [15, "빨강"],
  [40, "주황"],
  [65, "노랑"],
  [90, "연두"],
  [150, "초록"],
  [185, "청록"],
  [250, "파랑"],
  [290, "보라"],
  [335, "분홍"],
  [360, "빨강"],
] as const;

// 전각 글자는 일반 글자로 바꾸고 앞뒤 공백과 맨 앞의 #을 지운다.
function digitsOf(text: string) {
  return text.normalize("NFKC").trim().replace(/^#/, "");
}

/** "#abc", "abc", "#aabbcc"를 "#AABBCC"로 바꾼다. 읽을 수 없으면 null */
export function parseHex(text: string) {
  const digits = digitsOf(text);
  if (!hexDigits.test(digits)) return null;
  const full =
    digits.length === 3
      ? [...digits].map((digit) => digit + digit).join("")
      : digits;
  return `#${full.toUpperCase()}`;
}

/** 0에서 9, A에서 F 말고 다른 글자가 섞였는지 */
export function hasStrayCharacters(text: string) {
  return /[^0-9a-f]/i.test(digitsOf(text));
}

function channels(hex: string) {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
}

function toByte(unit: number) {
  const byte = Math.round(unit * 255);
  return byte.toString(16).padStart(2, "0");
}

export function hsvToHex({ h, s, v }: Hsv) {
  const value = v / 100;
  const chroma = value * (s / 100);
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    return value - chroma * Math.max(0, Math.min(k, 4 - k, 1));
  };
  const bytes = [5, 3, 1].map((offset) => toByte(channel(offset)));
  return `#${bytes.join("")}`.toUpperCase();
}

function hueOf(r: number, g: number, b: number, max: number, delta: number) {
  let sector: number;
  if (max === r) sector = ((g - b) / delta + 6) % 6;
  else if (max === g) sector = (b - r) / delta + 2;
  else sector = (r - g) / delta + 4;
  return Math.round(sector * 60) % 360;
}

/**
 * HEX를 HSV로 바꾼다. 회색이나 검정처럼 색상이나 채도가 정해지지 않는 색은
 * fallback의 값을 이어받아 영역과 막대의 손잡이가 엉뚱한 곳으로 튀지 않게 한다.
 */
export function hexToHsv(hex: string, fallback?: Hsv): Hsv {
  const [r, g, b] = channels(hex).map((channel) => channel / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  const v = Math.round(max * 100);
  if (v === 0) return { h: fallback?.h ?? 0, s: fallback?.s ?? 0, v };
  if (delta === 0) return { h: fallback?.h ?? 0, s: 0, v };
  return {
    h: hueOf(r, g, b, max, delta),
    s: Math.round((delta / max) * 100),
    v,
  };
}

export function hueName(h: number) {
  return hueNames.find(([end]) => h < end)?.[1] ?? "빨강";
}

/** 화면 읽기 도구와 화면에 함께 보여 줄 대략의 색 이름 */
export function colorName({ h, s, v }: Hsv) {
  if (v < 15) return "검정";
  if (s < 10) {
    if (v > 94) return "흰색";
    if (v < 45) return "어두운 회색";
    return v > 75 ? "밝은 회색" : "회색";
  }
  const base = hueName(h);
  if (v < 45) return `어두운 ${base}`;
  return s < 35 ? `연한 ${base}` : base;
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((channel) => {
    const unit = channel / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 두 색의 WCAG 대비. 1에서 21 사이 */
export function contrastRatio(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** 4.47이 4.5로 보여 기준을 넘긴 듯 읽히지 않게 소수 첫째 자리에서 내린다. */
export function formatRatio(ratio: number) {
  return `${Math.floor(ratio * 10 + 1e-9) / 10}:1`;
}

/** 검정과 흰색 중 이 색 위에서 대비가 더 높은 쪽 */
export function readableInk(hex: string) {
  return contrastRatio(hex, "#000000") >= contrastRatio(hex, "#FFFFFF")
    ? "#000000"
    : "#FFFFFF";
}
