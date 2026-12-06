import type { PatternGuide } from "@/lib/catalog/guide-types";
export const skeletonGuide = {
  steps:
    "최근 노트를 불러온 뒤 다시 불러오기로 같은 자리에서 대기와 완료를 비교하세요.",
  use: [
    "내용의 배치가 미리 정해진 목록을 불러올 때",
    "도착한 결과를 같은 위치에서 이어 읽게 할 때",
  ],
  avoid:
    "걸리는 시간이나 진행률을 정확히 설명해야 하는 작업에는 보조 정보가 필요합니다.",
  accessibility: [
    "목록은 aria-busy를 제공하고 장식용 뼈대는 접근성 트리에서 숨깁니다.",
    "감소 모션 설정에서는 정지한 바를 보이고 완료를 글로 알립니다.",
  ],
  alternative: {
    slug: "loading-button",
    reason:
      "사용자가 시작한 저장 작업은 해당 버튼에서 진행 상태를 보여 주세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 스켈레톤 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
