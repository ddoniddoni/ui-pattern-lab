import type { PatternMeta } from "@/lib/catalog/types";

export const activityTimeline = {
  slug: "activity-timeline",
  status: "ready",
  titleKo: "활동 타임라인",
  titleEn: "Activity timeline",
  categoryId: "records",
  summary: "무엇이 언제 바뀌었는지 시간순으로 기록합니다.",
  aliases: ["활동 이력", "변경 기록", "로그"],
  tags: ["이력", "시각", "기록", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 380,
  },
} as const satisfies PatternMeta;
