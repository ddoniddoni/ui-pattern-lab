import type { PatternMeta } from "@/lib/catalog/types";

export const checkboxGroup = {
  slug: "checkbox-group",
  status: "ready",
  titleKo: "체크박스 그룹",
  titleEn: "Checkbox group",
  categoryId: "input",
  summary: "동봉할 인쇄물을 여러 개 고르고 전체 선택과 부분 선택을 확인합니다.",
  aliases: ["체크 박스", "다중 선택 상자", "전체 선택"],
  tags: ["인쇄소", "다중 선택", "부분 선택"],
  demo: { mode: "inline", minHeight: 408 },
} as const satisfies PatternMeta;
