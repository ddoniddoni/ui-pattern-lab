import type { PatternMeta } from "@/lib/catalog/types";

export const starRating = {
  slug: "star-rating",
  status: "ready",
  titleKo: "별점",
  titleEn: "Star rating",
  categoryId: "input",
  summary:
    "별을 반 개 단위로 골라 점수를 매기고, 고르기 전 미리보기와 확정을 구분합니다.",
  aliases: [
    "평점",
    "별점 주기",
    "만족도",
    "후기 점수",
    "rating",
    "star rating",
  ],
  tags: ["후기", "평가", "슬라이더", "터치", "산장", "폼"],
  demo: { mode: "inline", minHeight: 720 },
} as const satisfies PatternMeta;
