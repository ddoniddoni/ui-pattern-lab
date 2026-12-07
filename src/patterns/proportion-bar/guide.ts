import type { PatternGuide } from "@/lib/catalog/guide-types";

export const proportionBarGuide = {
  steps:
    "각 방문 경로의 수치를 전체 합계로 나눈 비율입니다. 막대 왼쪽부터 범례와 같은 순서로 표시합니다.",
  use: [
    "합계가 하나인 데이터의 구성을 비교할 때",
    "세 가지 정도의 유입 경로를 요약할 때",
  ],
  avoid: "한 사람이 여러 항목에 중복 집계되면 항목별 수치를 따로 표시하세요.",
  accessibility: [
    "각 구간의 이름과 백분율을 목록으로도 제공합니다.",
    "항목 순서를 일치시켜 색 구분이 어려워도 값을 찾을 수 있습니다.",
  ],
  alternative: {
    slug: "ranked-list",
    reason: "구성 비율보다 항목별 실적을 비교할 때 순위 목록을 사용합니다.",
  },
  setup:
    "items에 고유한 label과 0 이상의 value를 전달하세요. 네 가지까지 색을 구분하며 합계가 0이면 집계 내역이 없다고 표시합니다.",
} satisfies PatternGuide;
