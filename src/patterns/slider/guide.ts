import type { PatternGuide } from "@/lib/catalog/guide-types";

export const sliderGuide = {
  steps:
    "손잡이를 움직여 제목 크기를 바꾸세요. 방향키는 1px씩, Home과 End는 범위의 양 끝으로 이동합니다.",
  use: [
    "결과를 보면서 제목 크기를 정할 때",
    "음량처럼 범위 안의 값을 연속적으로 조절할 때",
  ],
  avoid:
    "입력 범위가 아주 넓고 정확한 숫자를 자주 입력해야 하면 손잡이만으로 조절하기 어렵습니다.",
  accessibility: [
    "기본 range 입력에 라벨과 최솟값, 최댓값을 지정합니다.",
    "aria-valuetext에 단위를 포함해 현재 글자 크기를 전달합니다. 크기는 손잡이 옆 숫자로도 확인할 수 있습니다.",
  ],
  alternative: {
    slug: "number-stepper",
    reason: "정확한 인쇄 부수는 직접 입력하거나 한 부씩 조절할 수 있게 하세요.",
  },
  setup:
    "min과 max에 정수 범위를 지정하고 unit에는 화면과 보조 기술에서 읽을 단위를 전달합니다.",
} satisfies PatternGuide;
