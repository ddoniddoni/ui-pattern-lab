import type { PatternGuide } from "@/lib/catalog/guide-types";

export const metricCardGuide = {
  steps:
    "현재 값과 비교 기준을 먼저 읽고 아래 막대에서 최근 12개월의 흐름을 확인합니다. 진한 막대는 마지막 달입니다.",
  use: [
    "대시보드에서 중요한 수치 하나를 요약할 때",
    "이전 기간과의 변화를 함께 보고할 때",
  ],
  avoid: "각 시점의 정확한 값이 필요하면 기간과 수치를 표로 제공하세요.",
  accessibility: [
    "증감의 방향을 색과 함께 글자로 표시합니다.",
    "요약용 막대는 장식으로 두고 현재 값과 변동률을 본문에 씁니다.",
  ],
  alternative: {
    slug: "data-table",
    reason: "월별 수치를 직접 비교하려면 표가 적합합니다.",
  },
  setup:
    "label과 단위를 포함한 value, 비교 기간 comparison과 부호가 있는 백분율 change를 전달하세요. trend에는 0 이상의 월별 수치를 시간순으로 넣습니다.",
} satisfies PatternGuide;
