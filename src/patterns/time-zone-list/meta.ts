import type { PatternMeta } from "@/lib/catalog/types";

export const timeZoneList = {
  slug: "time-zone-list",
  status: "ready",
  titleKo: "시간대 비교",
  titleEn: "Time zone list",
  categoryId: "schedule",
  summary: "같은 순간의 현지 날짜와 시각을 도시별로 비교합니다.",
  aliases: ["세계 시계", "시차", "timezone"],
  tags: ["해외", "도시", "시간대", "일정", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 360,
  },
} as const satisfies PatternMeta;
