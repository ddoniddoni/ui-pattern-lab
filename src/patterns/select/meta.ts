import type { PatternMeta } from "@/lib/catalog/types";
export const select = {
  slug: "select",
  status: "ready",
  titleKo: "셀렉트",
  titleEn: "Select",
  categoryId: "input",
  summary: "정해진 작업 공간 목록에서 하나를 선택합니다.",
  aliases: ["선택 상자", "드롭다운"],
  tags: ["단일 선택", "예약"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
