import type { PatternGuide } from "@/lib/catalog/guide-types";

export const activityTimelineGuide = {
  steps:
    "최근 변경을 위에 놓고 시각과 작업 내용, 담당자를 한 줄에 표시합니다. 첫 번째 점이 가장 최근의 기록입니다.",
  use: [
    "문서가 승인되기까지의 과정을 살펴볼 때",
    "변경 내용과 담당자를 시간순으로 확인할 때",
  ],
  avoid:
    "아직 시작하지 않은 단계까지 포함해 전체 진행 상황을 안내하려면 단계 표시기를 사용하세요.",
  accessibility: [
    "시간순 목록을 ol로 묶어 순서를 보존합니다.",
    "시각에는 time 요소와 시간대가 포함된 날짜를 함께 제공합니다.",
  ],
  alternative: {
    slug: "step-indicator",
    reason: "예정된 절차 안에서 현재 위치를 보여 주는 데 적합합니다.",
  },
  setup:
    "entries를 최신순으로 전달하세요. dateTime에는 ISO 날짜와 시각을, time에는 화면에 표시할 시각을 넣습니다. 여러 날을 표시하면 날짜도 구분해 주세요.",
} satisfies PatternGuide;
