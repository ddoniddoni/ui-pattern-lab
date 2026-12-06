import type { PatternMeta } from "@/lib/catalog/types";

export const timePicker = {
  slug: "time-picker",
  status: "ready",
  titleKo: "시간 선택기",
  titleEn: "Time picker",
  categoryId: "input",
  summary: "시간을 움직이며 산장에 도착할 때의 하늘과 호수를 미리 봅니다.",
  aliases: ["시각 선택", "시간 입력", "타임 피커", "타임피커"],
  tags: ["산장", "여행", "숙박", "예약", "도착", "시계", "시분", "하루 재생"],
  demo: { mode: "inline", minHeight: 476 },
} as const satisfies PatternMeta;
