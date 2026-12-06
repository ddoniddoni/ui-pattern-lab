import type { PatternMeta } from "@/lib/catalog/types";
export const pagination = {
  slug: "pagination",
  status: "ready",
  titleKo: "페이지네이션",
  titleEn: "Pagination",
  categoryId: "navigation",
  summary: "자료 30건을 다섯 건씩 나누어 페이지를 이동합니다.",
  aliases: ["쪽 나누기", "페이지 이동"],
  tags: ["이전", "다음"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
