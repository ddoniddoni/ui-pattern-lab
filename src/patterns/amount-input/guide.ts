import type { PatternGuide } from "@/lib/catalog/guide-types";

export const amountInputGuide = {
  steps:
    "12345를 입력한 다음 2와 3 사이에 숫자를 넣어 보세요. 쉼표가 옮겨져도 커서는 방금 입력한 숫자 뒤에 남습니다. ‘₩12,000원’을 붙여넣거나 전액을 눌러 남을 잔액을 확인해 보세요.",
  use: [
    "송금액이나 예산처럼 원 단위 정수를 입력할 때",
    "자릿수를 잘못 입력하지 않도록 한글로 금액을 한 번 더 확인할 때",
  ],
  avoid:
    "소수점이 필요한 외화나 음수를 허용하는 회계 내역은 각각의 통화와 부호 규칙에 맞는 입력란을 사용하세요.",
  accessibility: [
    "입력란에 원 단위를 명시하고 숫자 키패드를 요청합니다. 한글 금액과 오류 안내는 입력란에 연결되어 있습니다.",
    "쉼표 양옆에서 Backspace와 Delete로 숫자를 지울 수 있습니다. 빠른 금액 버튼과 지우기는 키보드로도 조작할 수 있습니다.",
  ],
  alternative: {
    slug: "number-stepper",
    reason:
      "범위가 작고 한 단위씩 바꾸는 수량이라면 숫자 스테퍼로 조절할 수 있습니다.",
  },
  setup:
    "Component, Usage, Styles 탭의 파일을 같은 폴더에 저장하세요. value에 0부터 999,999,999까지의 정수 또는 빈 값인 null을 전달하고 onChange로 갱신하세요. 잔액 확인과 빠른 금액 버튼은 데모에 있습니다.",
} satisfies PatternGuide;
