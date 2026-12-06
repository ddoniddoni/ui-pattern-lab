import type { PatternGuide } from "@/lib/catalog/guide-types";

export const timePickerGuide = {
  steps:
    "시간 막대를 좌우로 끌어 호수의 빛이 변하는 모습을 보세요. 아침, 낮, 노을, 밤 중 하나를 골라 시와 분을 직접 조정할 수 있습니다. ‘하루 재생’을 누르고 마음에 드는 순간에 멈추면 그 시각이 남습니다.",
  use: [
    "도착이나 출발처럼 하루 중 특정 시각을 분 단위로 정할 때",
    "자주 쓰는 시각을 먼저 고르고 몇 분씩 조정할 때",
  ],
  avoid:
    "예약 가능한 회차가 몇 개뿐이면 각 회차의 시작 시각을 선택지로 보여 주세요.",
  accessibility: [
    "시와 분을 각각 입력하고 Enter로 적용합니다. 잘못된 값을 입력하면 허용 범위를 안내하고 Escape로 편집을 취소합니다.",
    "시간 막대에서 방향키로 1분, Page Up과 Page Down으로 1시간씩 이동합니다. Home과 End는 하루의 처음과 끝으로 이동합니다.",
  ],
  alternative: {
    slug: "radio-group",
    reason:
      "출발편이 몇 개뿐이라면 라디오 그룹으로 가능한 시각을 한눈에 비교할 수 있습니다.",
  },
  setup:
    "component.tsx, demo.tsx, time-picker.css를 같은 폴더에 저장하고 public에 lodge-panorama.webp를 넣으세요. value는 자정부터 지난 분으로 0부터 1439까지입니다. 풍경은 하루의 변화를 표현한 예시입니다.",
} satisfies PatternGuide;
