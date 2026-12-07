import type { PatternGuide } from "@/lib/catalog/guide-types";

export const rankedListGuide = {
  steps:
    "조회 수가 높은 보고서부터 표시합니다. 가장 큰 값을 기준으로 나머지 막대 길이를 계산합니다.",
  use: [
    "자주 찾는 문서나 상품을 요약할 때",
    "같은 단위의 수치를 크기순으로 비교할 때",
  ],
  avoid: "여러 열을 정렬하거나 모든 기록을 탐색해야 한다면 표를 제공하세요.",
  accessibility: [
    "순위를 순서 있는 목록으로 표현합니다.",
    "막대의 길이와 함께 값과 단위를 글자로 표시합니다.",
  ],
  alternative: {
    slug: "proportion-bar",
    reason:
      "각 항목이 전체의 얼마를 차지하는지 설명할 때 비율 막대가 적합합니다.",
  },
  setup:
    "items에 고유한 name과 0 이상의 value를 넣고 unit으로 단위를 지정하세요. 같은 값은 입력 순서를 유지합니다.",
} satisfies PatternGuide;
