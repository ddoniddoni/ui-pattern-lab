import type { PatternMeta } from "@/lib/catalog/types";

export const monthCalendar = {
  slug: "month-calendar",
  status: "ready",
  titleKo: "월 달력",
  titleEn: "Month calendar",
  categoryId: "schedule",
  summary:
    "한 달의 일정을 날짜 칸에 펼쳐 보고 고른 날의 목록을 달력 바로 아래에서 확인합니다.",
  aliases: [
    "달력",
    "캘린더",
    "월간 달력",
    "월간 일정",
    "month view",
    "calendar",
  ],
  tags: ["일정", "예약", "산장", "객실", "만실", "키보드"],
  demo: { mode: "inline", minHeight: 960 },
} as const satisfies PatternMeta;
