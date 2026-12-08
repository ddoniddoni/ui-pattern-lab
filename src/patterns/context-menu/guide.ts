import type { PatternGuide } from "@/lib/catalog/guide-types";

export const contextMenuGuide = {
  steps:
    "파일을 마우스 오른쪽 버튼으로 누르거나 휴대폰에서 0.5초 길게 누르면 누른 자리에 메뉴가 열립니다. 키보드로는 파일에 포커스를 두고 메뉴 키나 Shift+F10을 누르고, 줄 끝의 더 보기 버튼으로도 같은 메뉴를 열 수 있어요. 삭제는 한 번 더 확인한 뒤에 지웁니다.",
  use: [
    "목록의 항목마다 이름 바꾸기, 복제, 삭제처럼 자주 쓰는 동작이 여러 개 있을 때",
    "파일, 사진, 메시지처럼 데스크톱 앱에서 오른쪽 버튼에 익숙한 대상을 다룰 때",
  ],
  avoid:
    "동작을 오른쪽 버튼에만 숨기지 마세요. 많은 사람이 오른쪽 버튼과 길게 누르기를 모르므로 같은 메뉴를 여는 더 보기 버튼을 항목마다 함께 둡니다.",
  accessibility: [
    "대상마다 메뉴 키나 Shift+F10으로 메뉴를 열 수 있다는 안내를 설명으로 연결합니다. 메뉴는 menu와 menuitem 역할로 만들고, 방향키, Home, End, 첫 글자나 초성으로 이동해 Enter로 실행합니다.",
    "Escape나 바깥 누르기로 닫으면 메뉴를 연 대상이나 더 보기 버튼으로 포커스를 돌려줍니다. 쓸 수 없는 항목은 숨기지 않고 aria-disabled로 알리며, 위험한 동작은 확인 창에서 취소에 먼저 포커스를 둡니다.",
  ],
  alternative: {
    slug: "selection-menu",
    reason:
      "동작이 아니라 정렬 기준처럼 값 하나를 고르는 메뉴라면 버튼에 붙은 선택 메뉴를 사용하세요.",
  },
  setup:
    "component.tsx와 context-menu.css를 같은 폴더에 두세요. 목록 전체를 ContextMenu로 감싸고 각 항목에 ContextMenuTarget과 ContextMenuButton을 같은 target 값으로 둡니다. items는 target을 받아 그 항목의 동작 목록을 돌려주고, danger를 켠 동작은 confirm 문장으로 한 번 더 묻습니다.",
} satisfies PatternGuide;
