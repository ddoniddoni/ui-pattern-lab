import type { PatternMeta } from "@/lib/catalog/types";

export const dateRangePicker = {
  slug: "date-range-picker",
  status: "ready",
  titleKo: "기간 선택기",
  titleEn: "Date range picker",
  categoryId: "input",
  summary: "달력에서 날짜를 드래그하며 산장에서 보낼 밤을 미리 봅니다.",
  aliases: ["날짜 범위 선택", "기간 선택 달력", "데이트 레인지 피커"],
  tags: ["여행", "산장", "숙박", "예약", "체크인", "체크아웃", "드래그"],
  demo: { mode: "inline", minHeight: 478 },
} as const satisfies PatternMeta;
