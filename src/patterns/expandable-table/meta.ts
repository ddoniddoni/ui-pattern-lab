import type { PatternMeta } from "@/lib/catalog/types";

export const expandableTable = {
  slug: "expandable-table",
  status: "ready",
  titleKo: "펼치는 표 행",
  titleEn: "Expandable table rows",
  categoryId: "disclosure",
  summary:
    "표의 행을 펼쳐 같은 자리에서 세부 내용을 보고, 정렬해도 펼친 행을 그대로 유지합니다.",
  aliases: [
    "행 펼치기",
    "확장 행",
    "상세 행",
    "펼침 표",
    "expandable rows",
    "expandable table",
    "row details",
  ],
  tags: ["인쇄소", "표", "정렬", "주문", "카드 목록"],
  demo: { mode: "inline", minHeight: 760 },
} as const satisfies PatternMeta;
