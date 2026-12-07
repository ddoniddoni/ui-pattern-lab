import type { PatternGuide } from "@/lib/catalog/guide-types";

export const dailyAgendaGuide = {
  steps:
    "시간, 일정명, 소요 시간을 같은 위치에 맞춥니다. 시작 시각이 이른 일정을 위에 표시합니다.",
  use: [
    "오늘의 회의와 집중 업무를 정리할 때",
    "세미나나 워크숍의 진행 순서를 안내할 때",
  ],
  avoid: "여러 날에 걸친 예약 기간을 고르는 화면에서는 달력을 사용하세요.",
  accessibility: [
    "시작 시각과 소요 시간을 구분해 읽을 수 있도록 분 단위를 적습니다.",
    "긴 일정명만 다음 줄로 내려가도록 양쪽 시간 열을 유지합니다.",
  ],
  alternative: {
    slug: "meeting-card",
    reason: "특정 일정의 날짜와 장소까지 자세히 전달할 수 있습니다.",
  },
  setup:
    "각 항목에 고유한 id, HH:mm 형식의 start, 제목 title과 소요 시간 minutes를 넣으세요. 같은 시각의 항목은 입력 순서를 유지합니다.",
} satisfies PatternGuide;
