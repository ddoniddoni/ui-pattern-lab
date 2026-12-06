import type { PatternMeta } from "@/lib/catalog/types";

export const pullToRefresh = {
  slug: "pull-to-refresh",
  status: "ready",
  titleKo: "당겨서 새로고침",
  titleEn: "Pull to refresh",
  categoryId: "feedback",
  summary: "목록 맨 위에서 아래로 당겼다 놓아 최신 내역을 불러옵니다.",
  aliases: [
    "풀 투 리프레시",
    "당겨서 갱신",
    "스와이프 새로고침",
    "pull-to-refresh",
  ],
  tags: ["스크롤", "제스처", "로딩"],
  demo: { mode: "frame", minHeight: 540 },
} as const satisfies PatternMeta;
