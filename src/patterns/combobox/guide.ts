import type { PatternGuide } from "@/lib/catalog/guide-types";
export const comboboxGuide = {
  steps:
    "‘기록’을 입력한 뒤 방향키와 Enter로 공간을 선택하세요. 목록을 연 채 페이지를 스크롤하면 입력창 주변의 여유 공간에 따라 목록이 위나 아래에 열립니다.",
  use: [
    "후보 이름의 일부만 기억할 때",
    "입력하면서 일치하는 공간을 골라야 할 때",
  ],
  avoid: "세 가지뿐인 짧은 고정 목록에는 입력이 추가 부담입니다.",
  accessibility: [
    "입력에 포커스를 유지하고 활성 후보를 aria-activedescendant로 연결합니다.",
    "방향키와 Enter로 선택하고 Escape로 후보를 닫습니다.",
  ],
  alternative: {
    slug: "select",
    reason: "후보가 적다면 네이티브 셀렉트가 간결합니다.",
  },
  setup:
    "component.tsx와 demo.tsx를 같은 폴더에 두고 상위 폴더에 Placement 탭의 use-popup-placement.ts를 저장하세요. demo.tsx의 기본 컴포넌트를 렌더링하세요.",
} satisfies PatternGuide;
