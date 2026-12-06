import type { PatternMeta } from "@/lib/catalog/types";

export const reorderableList = {
  slug: "reorderable-list",
  status: "ready",
  titleKo: "순서 바꾸기 목록",
  titleEn: "Reorderable list",
  categoryId: "data",
  summary: "손잡이를 끌어 항목의 순서를 바꾸고 새 위치에 놓습니다.",
  aliases: [
    "드래그 정렬",
    "순서 변경",
    "드래그 앤 드롭",
    "sortable list",
    "drag and drop",
  ],
  tags: ["목록", "제스처", "재정렬"],
  demo: { mode: "inline", minHeight: 520 },
} as const satisfies PatternMeta;
