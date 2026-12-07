import type { PatternMeta } from "@/lib/catalog/types";

export const dailyAgenda = {
  slug: "daily-agenda",
  status: "ready",
  titleKo: "하루 일정표",
  titleEn: "Daily agenda",
  categoryId: "schedule",
  summary: "시작 시각 순서로 하루의 업무와 소요 시간을 정리합니다.",
  aliases: ["아젠다", "타임테이블", "시간표"],
  tags: ["일정", "스케줄", "회의", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 380,
  },
} as const satisfies PatternMeta;
