import type { PatternGuide } from "@/lib/catalog/guide-types";

export const meetingCardGuide = {
  steps:
    "달력 모양의 날짜 옆에 회의 제목과 시간, 장소를 배치합니다. 날짜에서 요일을 계산합니다.",
  use: [
    "하나의 회의 초대 내용을 요약할 때",
    "일정 목록에서 날짜와 장소를 빠르게 찾을 때",
  ],
  avoid: "하루에 여러 일정이 이어진다면 시간순으로 묶어 보여 주세요.",
  accessibility: [
    "날짜와 시각은 time 요소로 표현합니다.",
    "시계와 위치 아이콘은 보조 기술에서 숨기고 텍스트로 정보를 전달합니다.",
  ],
  alternative: {
    slug: "daily-agenda",
    reason: "같은 날에 잡힌 일정을 시작 순서대로 볼 수 있습니다.",
  },
  setup:
    "date에 YYYY-MM-DD 형식의 날짜를, start와 end에 같은 날의 현지 시각을 HH:mm 형식으로 전달하세요. 아이콘은 lucide-react에서 가져옵니다.",
} satisfies PatternGuide;
