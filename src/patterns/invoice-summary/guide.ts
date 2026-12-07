import type { PatternGuide } from "@/lib/catalog/guide-types";

export const invoiceSummaryGuide = {
  steps:
    "이용료와 추가 요금을 먼저 나열하고 할인 금액에는 음수를 사용합니다. 마지막 행에서 모든 항목을 더한 금액을 확인합니다.",
  use: [
    "이용 내역의 계산 근거를 설명할 때",
    "주문 금액과 할인 적용 결과를 표시할 때",
  ],
  avoid:
    "수량이나 할인 옵션을 조정하는 단계에서는 사용자가 값을 바꿀 수 있는 입력란을 제공하세요.",
  accessibility: [
    "표 제목과 각 행의 머리글을 지정해 어떤 금액인지 알 수 있게 합니다.",
    "할인은 음수 기호와 항목 이름으로, 합계는 별도 행으로 구분합니다.",
  ],
  alternative: {
    slug: "amount-input",
    reason: "사용자가 직접 원화 금액을 지정해야 할 때 사용합니다.",
  },
  setup:
    "lines에 고유한 label과 원 단위 정수 amount를 넣으세요. 차감 항목은 음수로 전달하며 합계는 표시한 값으로 계산합니다.",
} satisfies PatternGuide;
