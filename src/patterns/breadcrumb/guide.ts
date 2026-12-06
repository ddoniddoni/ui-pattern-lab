import type { PatternGuide } from "@/lib/catalog/guide-types";
export const breadcrumbGuide = {
  steps:
    "자료실 또는 시각 기록을 눌러 상위로 이동한 뒤 하위 컬렉션을 다시 여세요.",
  use: [
    "자료가 계층으로 분류되어 있을 때",
    "상세에서 부모 컬렉션으로 돌아갈 때",
  ],
  avoid: "단계가 없는 평면 목록에 인위적인 경로를 만들면 위치를 오해합니다.",
  accessibility: [
    "이름이 있는 탐색 영역에 순서대로 경로를 표시합니다.",
    "현재 위치에 aria-current를 지정하고 구분자는 읽기에서 제외합니다.",
  ],
  alternative: {
    slug: "tabs",
    reason: "같은 수준의 주제를 바꾸려면 탭을 사용하세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 브레드크럼 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
