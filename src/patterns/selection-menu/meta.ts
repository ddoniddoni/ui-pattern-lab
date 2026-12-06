import type { PatternMeta } from "@/lib/catalog/types";

export const selectionMenu = {
  slug: "selection-menu",
  status: "ready",
  titleKo: "선택 메뉴",
  titleEn: "Selection menu",
  categoryId: "overlay",
  summary: "버튼을 누른 채 원하는 항목까지 끌어 결제 내역의 순서를 바꿉니다.",
  aliases: [
    "드롭다운 메뉴",
    "정렬 메뉴",
    "팝업 메뉴",
    "메뉴 버튼",
    "dropdown menu",
  ],
  tags: ["정렬", "결제", "목록", "선택", "체크", "드래그"],
  demo: { mode: "inline", minHeight: 432 },
} as const satisfies PatternMeta;
