import type { PatternMeta } from "@/lib/catalog/types";

export const meetingCard = {
  slug: "meeting-card",
  status: "ready",
  titleKo: "회의 카드",
  titleEn: "Meeting card",
  categoryId: "schedule",
  summary: "회의 날짜와 시간, 장소를 한곳에 모아 보여줍니다.",
  aliases: ["일정 카드", "이벤트 카드", "회의 초대장"],
  tags: ["캘린더", "일정", "회의실", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 310,
  },
} as const satisfies PatternMeta;
