import type { PatternMeta } from "@/lib/catalog/types";

export const diffViewer = {
  slug: "diff-viewer",
  status: "ready",
  titleKo: "변경 비교",
  titleEn: "Diff viewer",
  categoryId: "records",
  summary:
    "두 버전 글의 바뀐 줄과 낱말을 나란히 또는 한 줄로 보여 주고 바뀐 곳 사이를 옮겨 다닙니다.",
  aliases: [
    "차이 비교",
    "버전 비교",
    "문서 비교",
    "수정 내역",
    "diff",
    "diff viewer",
    "compare",
  ],
  tags: ["인쇄소", "문서", "버전", "낱말 강조", "표"],
  demo: { mode: "inline", minHeight: 780 },
} as const satisfies PatternMeta;
