import type { PatternGuide } from "@/lib/catalog/guide-types";

export const commandPaletteGuide = {
  steps:
    "명령 찾기 버튼을 누르거나 작업판 안에서 ⌘K(Windows와 Linux는 Ctrl+K)를 누르면 창이 열립니다. ㅇㅅ처럼 초성만 넣거나 글자 몇 개만 넣어도 순서대로 들어 있는 명령을 찾고, 맞은 글자를 굵게 보여 줍니다. 방향키로 고르고 Enter를 누르면 실행한 뒤 닫히고, 다시 열면 최근에 실행한 명령 3개가 먼저 보입니다.",
  use: [
    "메뉴 여러 곳에 흩어진 기능을 키보드만으로 빠르게 실행하게 할 때",
    "자주 쓰는 사람이 기능 이름 일부나 초성만으로 바로 찾아가게 할 때",
  ],
  avoid:
    "명령 팔레트를 유일한 실행 방법으로 두지 마세요. 처음 쓰는 사람은 단축키와 명령 이름을 모르므로 같은 기능을 화면의 버튼이나 메뉴에서도 찾을 수 있어야 합니다.",
  accessibility: [
    "창은 이름이 명령 찾기인 대화상자이고, 열리면 검색어 입력에 포커스를 둡니다. Tab은 창 안에서만 돌고, Escape로 닫거나 명령을 실행하면 연 버튼으로 포커스가 돌아갑니다.",
    "결과는 listbox와 aria-activedescendant로 연결해 포커스를 입력에 둔 채 방향키로 고릅니다. 결과 개수와 찾는 명령이 없다는 안내는 알림 영역으로 전달합니다.",
    "단축키는 데모 영역 안에 포커스가 있을 때만 듣습니다. 페이지 전체의 키보드를 가로채면 화면 읽기 도구와 브라우저 단축키와 부딪힙니다.",
  ],
  alternative: {
    slug: "popover",
    reason:
      "명령이 몇 개뿐이라면 검색 없이 버튼 가까이에 띄우는 팝오버 메뉴로 충분합니다.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. open과 onOpenChange로 열림 상태를 관리하고, commands에 id, label, group, keywords, shortcut, run을 넘깁니다. 실행한 명령의 id를 앞에서부터 모아 recent로 전달하면 검색어가 없을 때 최근 명령 3개를 먼저 보여 줍니다. 단축키는 isPaletteShortcut으로 앱 영역의 onKeyDown에서 확인하세요.",
} satisfies PatternGuide;
