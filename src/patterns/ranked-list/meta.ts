import type { PatternMeta } from "@/lib/catalog/types";

export const rankedList = {
  slug: "ranked-list",
  status: "ready",
  titleKo: "순위 목록",
  titleEn: "Ranked list",
  categoryId: "metrics",
  summary: "순위와 실적을 나란히 놓아 항목 간 격차를 보여줍니다.",
  aliases: ["랭킹", "순위표", "리더보드"],
  tags: ["순서", "판매량", "순위", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 360,
  },
} as const satisfies PatternMeta;
