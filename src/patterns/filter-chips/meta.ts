import type { PatternMeta } from "@/lib/catalog/types";
export const filterChips = {
  slug: "filter-chips",
  status: "ready",
  titleKo: "필터 칩",
  titleEn: "Filter chips",
  categoryId: "data",
  summary: "자료 조건을 여러 개 골라 모두 일치하는 결과를 찾습니다.",
  aliases: ["필터 태그", "조건 칩"],
  tags: ["다중 선택", "AND"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
