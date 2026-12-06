import type { PatternGuide } from "@/lib/catalog/guide-types";

export const radioGroupGuide = {
  steps:
    "제본 방식을 고른 뒤 방향키를 눌러 보세요. 책등 모양과 설명이 함께 바뀝니다.",
  use: [
    "세 가지 제본 방식 중 하나로 주문할 때",
    "짧은 목록에서 모든 후보를 한눈에 비교해야 할 때",
  ],
  avoid:
    "서로 독립적인 부가 옵션을 라디오로 묶으면 앞서 고른 옵션이 취소됩니다.",
  accessibility: [
    "같은 그룹의 라디오에 공통 name을 주고 그룹마다 고유한 값을 만듭니다.",
    "Tab으로 선택된 항목에 진입하고 방향키로 선택을 옮깁니다. 제본 방식에 관한 설명은 상태 영역에서 읽을 수 있습니다.",
  ],
  alternative: {
    slug: "checkbox-group",
    reason:
      "엽서와 책갈피를 함께 넣을 수 있다면 각 항목을 따로 체크하게 하세요.",
  },
  setup:
    "options의 항목 이름은 서로 다르게 지정하고 value의 초기값을 그중 하나로 설정합니다.",
} satisfies PatternGuide;
