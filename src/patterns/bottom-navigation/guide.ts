import type { PatternGuide } from "@/lib/catalog/guide-types";

export const bottomNavigationGuide = {
  steps:
    "휴대폰 화면 아래의 홈, 주문, 알림, 내 정보를 눌러 화면을 바꾸세요. 지금 화면의 탭을 한 번 더 누르면 그 화면의 맨 위로 올라가고, 다른 화면에 다녀오면 보던 위치에서 이어 봅니다. 스크롤하면 탭 바 숨기기를 켜 두면 아래로 내릴 때 탭 바가 내려가고 위로 올리면 다시 올라와요. 알림 화면의 모두 읽음을 누르면 알림 탭의 배지가 사라집니다.",
  use: [
    "모바일 앱이나 좁은 화면에서 자주 오가는 최상위 화면이 서너 개, 많아도 다섯 개일 때",
    "어느 화면에 있든 한 번에 다른 주요 화면으로 옮겨 가고, 돌아오면 하던 일을 이어 가야 할 때",
  ],
  avoid:
    "주요 화면이 여섯 개 이상이거나 화면 사이에 위아래 관계가 있다면 하단 탭 바에 억지로 넣지 마세요. 넓은 화면에서는 접히는 사이드바처럼 세로 메뉴가 더 많은 항목을 담고, 한 화면 안의 내용 나누기는 탭이 맡습니다.",
  accessibility: [
    "탭 바는 이름이 있는 nav 안의 링크 목록이고 현재 화면 링크는 aria-current를 page로 둡니다. 배지가 있으면 링크 이름이 “알림, 새 알림 3개”처럼 개수까지 읽히고, 화면을 바꾸거나 맨 위로 올리면 상태 영역이 한 번 알려 줍니다.",
    "탭 바가 숨어 있어도 Tab 키로 초점이 들어오면 바로 다시 올라옵니다. 숨길 때도 inert나 visibility를 쓰지 않아 키보드와 화면 읽기 도구가 늘 닿고, 동작 줄이기를 켜면 숨기지 않습니다. 아래 여백은 env(safe-area-inset-bottom)만큼 더해 홈 막대에 가리지 않아요.",
  ],
  alternative: {
    slug: "tabs",
    reason:
      "주요 화면을 오가는 것이 아니라 한 화면 안의 내용을 몇 갈래로 나눠 볼 때는 탭으로 같은 자리에서 바꾸세요.",
  },
  setup:
    "Component, Usage, Styles 세 탭의 파일을 같은 폴더에 두고, 높이가 정해진 상자 안에 컴포넌트를 넣으세요. items에 id, label, href, icon과 선택으로 badge, badgeLabel을 넘기고 current와 onNavigate로 지금 화면을 관리합니다. 링크는 기본 이동을 막고 onNavigate만 부르므로, 실제 앱에서는 onNavigate에서 라우터 이동을 처리하세요. 화면 내용은 children으로 넘기면 화면별 스크롤 위치를 기억하고, hideOnScroll을 켜면 스크롤 방향에 따라 탭 바를 숨깁니다.",
} satisfies PatternGuide;
