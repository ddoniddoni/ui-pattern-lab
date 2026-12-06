import type { PatternGuide } from "@/lib/catalog/guide-types";

export const imageComparisonGuide = {
  steps:
    "산장 그림의 손잡이를 끌거나 보고 싶은 지점을 누르세요. ‘상하’로 바꾸면 같은 비율로 지붕과 호수에 비친 모습을 비교할 수 있습니다. 모바일에서는 경계선을 잡고 위아래로 움직이세요. ‘반반 보기’를 누르면 다시 절반씩 보입니다.",
  use: [
    "같은 장소에서 촬영한 두 계절의 풍경을 비교할 때",
    "사진 보정이나 공간 리모델링 전후의 차이를 살펴볼 때",
  ],
  avoid:
    "두 이미지의 구도나 배율이 다르면 경계에서 피사체가 어긋납니다. 이때는 사진을 나란히 보여 주세요.",
  accessibility: [
    "방향키로 경계선을 1%씩 옮깁니다. Page Up과 Page Down은 10%씩 이동하고 Home은 겨울, End는 여름 전체를 보여 줍니다.",
    "각 계절에 이름과 비율을 표시합니다. 화면 읽기 도구로도 두 장면의 설명과 현재 비율을 확인할 수 있습니다.",
  ],
  alternative: {
    slug: "tabs",
    reason:
      "장면이 세 개 이상이거나 각 사진을 크게 살펴봐야 한다면 탭으로 한 장씩 전환할 수 있습니다.",
  },
  setup:
    "component.tsx, demo.tsx와 image-comparison.css를 같은 폴더에 넣고 public에 lodge-summer.webp와 lodge-winter.webp를 저장하세요. 두 이미지의 구도와 가로세로 비율을 맞추고 value에는 첫 이미지가 차지하는 비율을 0부터 100까지 전달하세요.",
} satisfies PatternGuide;
