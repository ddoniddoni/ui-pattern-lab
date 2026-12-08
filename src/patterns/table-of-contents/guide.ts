import type { PatternGuide } from "@/lib/catalog/guide-types";

export const tableOfContentsGuide = {
  steps:
    "안내문을 스크롤하면 위쪽 기준선을 지난 마지막 절이 목차에 강조되고 위쪽 막대가 읽은 비율만큼 찹니다. 맨 끝까지 내리면 마지막 절을 고릅니다. 목차를 누르면 그 절로 이동하고 제목으로 포커스가 옮겨 가요. 영역이 좁으면 목차가 위쪽의 접히는 버튼으로 바뀝니다.",
  use: [
    "약관, 이용 안내, 도움말처럼 절이 여러 개인 긴 문서에서 지금 위치를 알려 줄 때",
    "읽는 사람이 필요한 절만 골라 바로 이동해야 할 때",
  ],
  avoid:
    "한 화면에 다 보이는 짧은 글에는 목차를 두지 마세요. 강조가 계속 바뀌어 산만하고, 이동할 곳이 없어 링크만 늘어납니다.",
  accessibility: [
    "목차는 이름이 있는 nav 안의 링크 목록이고 현재 절 링크의 aria-current를 location으로 둡니다. 강조는 색과 함께 굵기와 왼쪽 막대로도 구분합니다.",
    "목차로 이동하면 해당 제목으로 포커스를 옮겨 이어서 읽거나 Tab으로 다음 내용에 갈 수 있습니다. 읽은 비율 막대는 화면 읽기 도구에서 숨기고, 동작 줄이기를 켜면 부드러운 스크롤 없이 바로 이동합니다.",
  ],
  alternative: {
    slug: "tabs",
    reason:
      "절이 서너 개뿐이고 한 번에 한 절만 보면 되는 내용이라면 문서를 길게 늘이지 말고 탭으로 나누세요.",
  },
  setup:
    "네 탭의 파일을 같은 폴더에 두세요. sections에 절의 id, 제목, 단계를 넘기고, 같은 id를 가진 제목이 들어 있는 스크롤 영역의 ref를 scrollRoot로 전달한 뒤 그 영역을 자식으로 넣습니다. 기준선은 영역 높이의 25% 지점이며 reading-position.ts에서 바꿀 수 있습니다. 주소의 해시를 바꾸려면 onNavigate에서 history.replaceState를 부르세요.",
} satisfies PatternGuide;
