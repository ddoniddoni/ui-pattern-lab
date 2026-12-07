import type { PatternMeta } from "@/lib/catalog/types";

export const uptimeHistory = {
  slug: "uptime-history",
  status: "ready",
  titleKo: "서비스 가동 이력",
  titleEn: "Uptime history",
  categoryId: "operations",
  summary: "일별 가동 상태와 중단 시간을 한 달 단위로 요약합니다.",
  aliases: ["가동률", "장애 이력", "업타임"],
  tags: ["모니터링", "서비스 상태", "장애", "운영", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 340,
  },
} as const satisfies PatternMeta;
