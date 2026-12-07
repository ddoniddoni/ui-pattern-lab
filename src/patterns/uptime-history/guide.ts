import type { PatternGuide } from "@/lib/catalog/guide-types";

export const uptimeHistoryGuide = {
  steps:
    "막대 하나가 하루를 나타냅니다. 11월 9일과 23일의 중단 시간 합계는 18분입니다. 월 전체 시간에서 중단 시간을 뺀 비율이 가동률입니다.",
  use: [
    "한 달 동안의 서비스 안정성을 보고할 때",
    "중단이 있었던 날과 누적 시간을 요약할 때",
  ],
  avoid:
    "장애의 원인이나 복구 단계를 알아야 한다면 상세 이력을 함께 제공하세요.",
  accessibility: [
    "중단이 있었던 날은 막대 길이와 색을 모두 바꿉니다.",
    "날짜와 중단 시간을 별도 목록으로 제공해 그래프 없이도 내용을 알 수 있습니다.",
  ],
  alternative: {
    slug: "activity-timeline",
    reason:
      "장애 발생부터 복구까지 어떤 조치가 있었는지 시간순으로 설명합니다.",
  },
  setup:
    "month에 YYYY-MM 형식의 집계 월을 지정합니다. downtime에는 일자를 키로, 그날 중단된 분 수를 0~1440 사이의 값으로 넣으세요. 생략한 일자는 정상 가동으로 집계합니다.",
} satisfies PatternGuide;
