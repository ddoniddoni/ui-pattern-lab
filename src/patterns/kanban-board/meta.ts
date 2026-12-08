import type { PatternMeta } from "@/lib/catalog/types";

export const kanbanBoard = {
  slug: "kanban-board",
  status: "ready",
  titleKo: "칸반 보드",
  titleEn: "Kanban board",
  categoryId: "data",
  summary:
    "카드를 끌거나 키보드로 들어 상태 열 사이로 옮기고 열 안의 순서를 바꿉니다.",
  aliases: [
    "칸반",
    "작업 보드",
    "업무 진행판",
    "드래그 앤 드롭",
    "kanban",
    "task board",
  ],
  tags: ["인쇄소", "드래그", "키보드", "열 제한", "재정렬"],
  demo: { mode: "inline", minHeight: 660 },
} as const satisfies PatternMeta;
