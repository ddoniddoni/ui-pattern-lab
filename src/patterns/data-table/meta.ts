import type { PatternMeta } from "@/lib/catalog/types";
export const dataTable = {
  slug: "data-table",
  status: "ready",
  titleKo: "데이터 테이블",
  titleEn: "Data table",
  categoryId: "data",
  summary: "자료명과 쪽수를 열별로 정렬해 비교합니다.",
  aliases: ["데이터 표", "정렬 표"],
  tags: ["열", "정렬"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
