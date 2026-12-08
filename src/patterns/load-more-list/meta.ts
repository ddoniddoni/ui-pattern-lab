import type { PatternMeta } from "@/lib/catalog/types";

export const loadMoreList = {
  slug: "load-more-list",
  status: "ready",
  titleKo: "더 보기 목록",
  titleEn: "Load more list",
  categoryId: "navigation",
  summary: "긴 목록을 조금씩 불러오며 보던 자리와 불러온 개수를 지킵니다.",
  aliases: [
    "더 보기 버튼",
    "더보기 목록",
    "점진적 불러오기",
    "무한 스크롤",
    "load more",
    "infinite scroll",
    "incremental loading",
  ],
  tags: ["목록", "불러오기", "자동 불러오기", "다시 시도", "후기", "산장"],
  demo: { mode: "inline", minHeight: 800 },
} as const satisfies PatternMeta;
