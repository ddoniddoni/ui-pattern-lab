import type { PatternMeta } from "@/lib/catalog/types";

export const treeView = {
  slug: "tree-view",
  status: "ready",
  titleKo: "트리 뷰",
  titleEn: "Tree view",
  categoryId: "navigation",
  summary:
    "작업 폴더를 펼치고 접으며 출력할 파일을 여러 개 고르고 용량 합계를 확인합니다.",
  aliases: [
    "트리",
    "폴더 트리",
    "파일 탐색기",
    "계층 목록",
    "tree",
    "file tree",
    "treeview",
  ],
  tags: ["인쇄소", "폴더", "다중 선택", "부분 선택", "키보드"],
  demo: { mode: "inline", minHeight: 720 },
} as const satisfies PatternMeta;
