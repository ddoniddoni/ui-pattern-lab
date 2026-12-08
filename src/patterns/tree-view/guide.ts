import type { PatternGuide } from "@/lib/catalog/guide-types";

export const treeViewGuide = {
  steps:
    "폴더 줄을 누르거나 Enter를 눌러 펼치고 접습니다. 체크 상자를 누르거나 Space를 누르면 고르고, 폴더를 고르면 안의 파일을 모두 고릅니다. 일부만 고른 폴더는 빼기 표시로 보입니다. 위아래 방향키로 보이는 항목을 오가고, 오른쪽은 펼치거나 첫 하위 항목으로, 왼쪽은 접거나 상위 폴더로 갑니다. 글자를 치면 그 글자나 초성으로 시작하는 항목으로 이동하고, 고른 파일 수와 용량 합계가 바로 바뀝니다.",
  use: [
    "폴더처럼 여러 단계로 묶인 항목을 펼쳐 보며 여러 개를 고를 때",
    "문서 목차, 조직도, 카테고리처럼 상하 관계가 분명한 목록을 탐색할 때",
  ],
  avoid:
    "한 단계짜리 목록이나 항목이 몇 개뿐인 선택에는 쓰지 마세요. 펼치고 접는 단계가 늘어날 뿐이고, 4단계를 넘게 겹치면 들여쓰기 때문에 좁은 화면에서 이름을 읽기 어렵습니다.",
  accessibility: [
    "트리 전체에서 Tab으로 들어가는 항목은 하나뿐이고 나머지는 방향키로 오갑니다. 항목마다 단계, 같은 단계의 개수와 순서, 펼침 상태를 알려 줍니다.",
    "선택 상태는 aria-checked로 전달하고 일부만 고른 폴더는 mixed로 알립니다. 폴더와 파일은 아이콘과 함께 파일 수나 용량 같은 글로도 구분하고, 고른 결과는 알림 영역에서 읽어 줍니다.",
  ],
  alternative: {
    slug: "checkbox-group",
    reason:
      "상하 관계 없이 몇 개의 항목만 고른다면 체크박스 그룹이 더 간단합니다.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. nodes에는 id, label, children을 담고 children이 있으면 폴더로 그립니다. expanded와 onExpandedChange로 펼친 폴더를 관리하고, selectable을 켜면 selected와 onSelectedChange로 고른 파일 id를 받습니다. selected에는 파일 id만 담기고 폴더 상태는 하위 파일로 계산하니 합계는 파일 기준으로 구하세요.",
} satisfies PatternGuide;
