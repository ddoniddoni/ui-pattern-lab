import type { PatternGuide } from "@/lib/catalog/guide-types";

export const selectionMenuGuide = {
  steps:
    "‘최신순’을 누른 채 원하는 정렬 기준 위에서 놓아 보세요. 버튼을 한 번 누르고 항목을 따로 눌러도 됩니다. 다시 열면 현재 선택 옆에 체크가 표시됩니다.",
  use: [
    "목록을 보던 자리에서 정렬 순서를 바꿀 때",
    "표시 방식이나 기간처럼 자주 바꾸는 설정 중 하나를 고를 때",
  ],
  avoid:
    "항목마다 긴 설명이 필요하거나 여러 설정을 함께 바꿔야 한다면 메뉴가 내용을 가리기 쉽습니다.",
  accessibility: [
    "버튼의 펼침 상태와 각 항목의 선택 여부를 전달합니다. 방향키로 이동하고 Home과 End로 처음과 끝에 갈 수 있습니다.",
    "Enter나 스페이스로 선택합니다. Escape를 누르면 선택을 유지한 채 원래 버튼으로 돌아갑니다.",
  ],
  alternative: {
    slug: "combobox",
    reason:
      "후보가 많고 이름 일부를 알고 있다면 검색으로 목록을 좁힐 수 있는 콤보박스가 적합합니다.",
  },
  setup:
    "component.tsx, demo.tsx, selection-menu.css를 같은 폴더에 저장하고 상위 폴더에 Placement 탭의 use-popup-placement.ts를 넣으세요. options에 고유한 value와 label을 지정하고 value와 onChange로 선택을 관리합니다.",
} satisfies PatternGuide;
