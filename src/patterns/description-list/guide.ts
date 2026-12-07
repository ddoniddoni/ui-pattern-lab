import type { PatternGuide } from "@/lib/catalog/guide-types";

export const descriptionListGuide = {
  steps:
    "왼쪽에는 항목 이름을, 오른쪽에는 해당 값을 정렬합니다. 긴 값은 같은 열 안에서 다음 줄로 이어집니다.",
  use: [
    "한 계약이나 주문의 속성을 읽을 때",
    "입력한 내용을 제출 전에 요약할 때",
  ],
  avoid: "여러 건에서 같은 항목을 비교할 때는 표를 사용하세요.",
  accessibility: [
    "dl 안에 dt와 dd를 쌍으로 배치합니다.",
    "긴 계약 번호를 줄바꿈해 확대하거나 좁은 화면에서도 전체 내용을 읽을 수 있게 합니다.",
  ],
  alternative: {
    slug: "data-table",
    reason: "같은 속성을 가진 여러 건을 비교할 때 사용합니다.",
  },
  setup:
    "title에 묶음의 이름을 지정하고 items에 label과 value를 표시 순서대로 넣으세요. label은 중복 없이 지정합니다.",
} satisfies PatternGuide;
