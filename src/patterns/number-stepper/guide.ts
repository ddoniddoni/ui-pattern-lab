import type { PatternGuide } from "@/lib/catalog/guide-types";

export const numberStepperGuide = {
  steps:
    "더하기와 빼기로 부수를 조절하거나 입력칸에 1부터 20까지의 정수를 입력하세요. 범위를 벗어나면 계산을 멈춥니다.",
  use: [
    "몇 부씩 증감하며 필요한 종이를 확인할 때",
    "정확한 수량을 직접 입력하는 방법도 필요할 때",
  ],
  avoid:
    "소수점 단위까지 조절해야 할 때는 정수 전용 수량 조절기가 필요한 정밀도를 제공하지 못합니다.",
  accessibility: [
    "입력칸에 라벨과 범위 안내를 연결하고 잘못된 값은 aria-invalid로 알립니다.",
    "각 버튼은 조절 대상과 방향을 함께 읽어 줍니다. 경계에서는 범위 밖으로 이동하는 버튼을 비활성화합니다.",
  ],
  alternative: {
    slug: "slider",
    reason:
      "시각적인 변화를 보면서 대략적인 값을 잡을 때는 슬라이더가 편합니다.",
  },
  setup:
    "초기값은 범위 안의 정수로 지정합니다. 입력이 비어 있거나 유효하지 않으면 onChange에 null을 전달해 계산을 멈춥니다.",
} satisfies PatternGuide;
