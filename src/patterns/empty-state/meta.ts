import type { PatternMeta } from "@/lib/catalog/types";
export const emptyState = {
  slug: "empty-state",
  status: "ready",
  titleKo: "빈 상태",
  titleEn: "Empty state",
  categoryId: "feedback",
  summary: "첫 기록이 없는 화면과 검색 결과가 없는 화면을 구분합니다.",
  aliases: ["빈 화면", "제로 스테이트"],
  tags: ["검색", "첫 사용"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
