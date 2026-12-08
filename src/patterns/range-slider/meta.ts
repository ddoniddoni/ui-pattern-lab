import type { PatternMeta } from "@/lib/catalog/types";

export const rangeSlider = {
  slug: "range-slider",
  status: "ready",
  titleKo: "범위 슬라이더",
  titleEn: "Range slider",
  categoryId: "input",
  summary:
    "손잡이 두 개로 최솟값과 최댓값을 함께 고르고 분포와 맞는 결과 수를 바로 보여 줍니다.",
  aliases: [
    "이중 슬라이더",
    "가격 범위",
    "가격 필터",
    "최소 최대",
    "range slider",
    "dual slider",
  ],
  tags: ["필터", "가격", "슬라이더", "터치", "산장", "폼"],
  demo: { mode: "inline", minHeight: 820 },
} as const satisfies PatternMeta;
