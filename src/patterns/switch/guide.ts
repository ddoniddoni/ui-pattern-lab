import type { PatternGuide } from "@/lib/catalog/guide-types";

export const switchPatternGuide = {
  steps:
    "재단선 표시를 눌러 엽서 네 모서리의 표시를 숨겨 보세요. 다시 누르면 표시가 돌아옵니다.",
  use: [
    "미리보기 보조선을 즉시 켜고 끌 때",
    "한 가지 설정이 현재 적용 중인지 알려 줄 때",
  ],
  avoid:
    "되돌리기 어렵거나 실행 전 검토가 필요한 작업을 바로 처리하는 데 쓰면 실수하기 쉽습니다.",
  accessibility: [
    "상태가 바뀌어도 스위치의 이름은 재단선 표시로 유지합니다.",
    "role과 aria-checked로 상태를 전달하고, 화면에서는 글자와 손잡이 위치로 구분합니다. Space와 Enter를 모두 지원합니다.",
  ],
  alternative: {
    slug: "checkbox-group",
    reason:
      "여러 항목을 모아 한 번에 제출하려면 체크박스로 선택 내용을 보여 주세요.",
  },
  setup:
    "checked에 현재 표시 여부를 전달하고 onChange에서 미리보기에 적용합니다.",
} satisfies PatternGuide;
