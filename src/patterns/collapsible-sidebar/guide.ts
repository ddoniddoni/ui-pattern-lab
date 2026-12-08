import type { PatternGuide } from "@/lib/catalog/guide-types";

export const collapsibleSidebarGuide = {
  steps:
    "사이드바 위의 접기 버튼을 누르거나, 데모 안에 포커스를 두고 [ 키를 누르면 아이콘 줄로 접히고 다시 펼쳐집니다. 접힌 상태에서 아이콘에 포인터를 올리거나 Tab으로 오면 이름표가 보이고, 주문을 누르면 옆에 진행 중과 완료 메뉴가 뜹니다. 데모 영역이 720px보다 좁으면 사이드바가 숨고 메뉴 버튼으로 서랍을 열며, Escape나 바깥 누르기로 닫습니다. 검색칸에 입력하는 동안에는 [ 키가 글자로 들어갑니다.",
  use: [
    "대시보드, 주문, 설정처럼 자주 오가는 화면이 다섯 개 넘게 있고 넓은 화면에서 작업하는 관리 도구",
    "표나 편집기처럼 본문이 넓을수록 편한 화면에서 메뉴를 잠시 줄여 공간을 확보할 때",
  ],
  avoid:
    "화면이 서너 개뿐인 모바일 중심 서비스에는 쓰지 마세요. 아이콘만 남은 메뉴는 처음 온 사람이 뜻을 알기 어려우니, 아이콘이 낯설거나 하위 메뉴가 깊다면 접지 말고 펼쳐 둡니다.",
  accessibility: [
    "메뉴는 nav 영역으로 묶고 현재 화면 링크는 aria-current의 page 값으로 알립니다. 접기 버튼과 하위 메뉴 버튼은 aria-expanded로 상태를 알리고, 접힌 상태에서도 링크 이름은 화면 읽기 도구에 그대로 남습니다.",
    "접힌 상태의 이름표는 키보드 포커스에서도 보이고 Escape로 숨길 수 있습니다. 옆 메뉴와 서랍은 Escape로 닫으면 연 버튼으로 포커스를 돌려주고, 서랍이 열린 동안 본문은 inert로 막고 Tab은 서랍 안에서 돕니다.",
  ],
  alternative: {
    slug: "tabs",
    reason:
      "화면이 서너 개뿐이고 한 페이지 안에서 내용만 바꾼다면 위쪽 탭이 더 단순합니다.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. items에는 id, label, icon과 하위 항목 children을 담고, current와 onNavigate로 현재 화면을, collapsed와 onCollapsedChange로 접힘 상태를 관리합니다. 링크는 기본 이동을 막고 onNavigate만 부르니 라우터 이동은 그 안에서 하세요. 배치는 화면이 아니라 컴포넌트 너비 720px을 기준으로 바뀝니다.",
} satisfies PatternGuide;
