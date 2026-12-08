import type { PatternMeta } from "@/lib/catalog/types";

export const contextMenu = {
  slug: "context-menu",
  status: "ready",
  titleKo: "컨텍스트 메뉴",
  titleEn: "Context menu",
  categoryId: "overlay",
  summary:
    "항목을 오른쪽 버튼이나 길게 눌러 그 자리에서 이름 바꾸기, 복제, 삭제 같은 동작을 고릅니다.",
  aliases: [
    "우클릭 메뉴",
    "오른쪽 클릭 메뉴",
    "길게 누르기 메뉴",
    "더 보기 메뉴",
    "context menu",
    "right-click menu",
  ],
  tags: ["인쇄소", "파일", "키보드", "길게 누르기", "삭제 확인"],
  demo: { mode: "inline", minHeight: 640 },
} as const satisfies PatternMeta;
