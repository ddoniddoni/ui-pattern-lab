import type { PatternMeta } from "@/lib/catalog/types";

export const tableOfContents = {
  slug: "table-of-contents",
  status: "ready",
  titleKo: "목차와 읽기 위치",
  titleEn: "Table of contents",
  categoryId: "navigation",
  summary:
    "긴 문서에서 지금 읽는 절을 목차에 표시하고 누르면 그 절로 이동합니다.",
  aliases: [
    "목차",
    "읽기 위치",
    "스크롤 스파이",
    "읽은 비율",
    "문서 목차",
    "table of contents",
    "TOC",
    "scrollspy",
  ],
  tags: ["문서", "안내", "스크롤", "탐색", "산장"],
  demo: { mode: "inline", minHeight: 640 },
} as const satisfies PatternMeta;
