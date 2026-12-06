import type { PatternGuide } from "@/lib/catalog/guide-types";
export const tabsGuide = {
  steps:
    "회의 노트의 ‘안건’, ‘결정’, ‘할 일’을 선택해 같은 노트의 서로 다른 내용을 펼쳐 보세요.",
  use: [
    "한 회의의 안건과 결정처럼 같은 대상의 정보를 주제별로 나눌 때",
    "한 번에 한 패널만 읽어도 되고 패널 사이를 자주 오갈 때",
  ],
  avoid:
    "여러 패널의 값을 나란히 비교해야 하는 작업에서는 숨겨진 내용을 기억해야 합니다.",
  accessibility: [
    "선택한 탭 하나만 Tab 순서에 포함됩니다. 좌우 방향키로 선택하고 Home과 End로 처음과 끝에 이동합니다.",
    "각 탭은 자신이 여는 패널을 가리킵니다. 선택되지 않은 패널은 숨겨지고 그 안으로 포커스가 들어가지 않습니다.",
  ],
  alternative: {
    slug: "drawer",
    reason:
      "원래 내용을 계속 보면서 세부 설정을 고쳐야 한다면 옆에서 열리는 드로어가 적합합니다.",
  },
  setup:
    "두 파일을 같은 폴더에 두고 TabsDemo를 렌더링하세요. 탭 목록에는 비어 있지 않은 고유 id, 짧은 이름, 바로 표시할 패널을 전달합니다.",
} satisfies PatternGuide;
