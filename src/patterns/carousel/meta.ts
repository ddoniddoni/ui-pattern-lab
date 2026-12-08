import type { PatternMeta } from "@/lib/catalog/types";

export const carousel = {
  slug: "carousel",
  status: "ready",
  titleKo: "캐러셀",
  titleEn: "Carousel",
  categoryId: "disclosure",
  summary:
    "사진 여러 장을 손가락이나 버튼으로 넘기고 지금 몇 번째 장인지 알려 줍니다.",
  aliases: [
    "슬라이더",
    "이미지 슬라이더",
    "사진 넘기기",
    "슬라이드쇼",
    "갤러리",
    "slider",
    "slideshow",
  ],
  tags: ["산장", "객실", "사진", "스와이프", "자동 재생", "스크롤 스냅"],
  demo: { mode: "inline", minHeight: 640 },
} as const satisfies PatternMeta;
