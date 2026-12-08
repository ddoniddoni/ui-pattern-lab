import type { PatternMeta } from "@/lib/catalog/types";

export const timeSlotPicker = {
  slug: "time-slot-picker",
  status: "ready",
  titleKo: "시간 칸 선택",
  titleEn: "Time slot picker",
  categoryId: "schedule",
  summary:
    "날짜를 고른 뒤 비어 있는 시간 칸에서 시작 시각을 고르고 이어지는 칸까지 함께 확인합니다.",
  aliases: [
    "예약 시간 선택",
    "타임 슬롯",
    "시간대 선택",
    "예약 칸",
    "time slot",
    "appointment picker",
    "booking slots",
  ],
  tags: ["인쇄소", "예약", "상담", "일정", "라디오 그룹", "키보드"],
  demo: { mode: "inline", minHeight: 860 },
} as const satisfies PatternMeta;
