import type { PatternGuide } from "@/lib/catalog/guide-types";

export const checkboxGroupGuide = {
  steps:
    "엽서를 선택한 상태에서 책갈피를 더해 보세요. 전체 선택을 두 번 누르면 모든 항목을 선택했다가 비울 수 있습니다.",
  use: [
    "한 주문에 여러 부록을 함께 넣을 때",
    "선택한 항목만 한꺼번에 처리할 때",
  ],
  avoid:
    "동시에 선택할 수 없는 항목을 체크박스로 나열하면 허용되는 조합을 알기 어렵습니다.",
  accessibility: [
    "fieldset과 legend로 같은 질문에 속한 항목을 묶습니다.",
    "일부만 선택하면 전체 선택의 indeterminate 속성을 설정합니다. Tab으로 이동하고 Space로 각 항목을 바꿀 수 있습니다.",
  ],
  alternative: {
    slug: "radio-group",
    reason:
      "제본 방식처럼 한 가지로 결정해야 할 때는 라디오 그룹을 사용하세요.",
  },
  setup:
    "options에는 서로 다른 항목 이름을 전달하고 selected에는 선택한 이름을 담습니다.",
} satisfies PatternGuide;
