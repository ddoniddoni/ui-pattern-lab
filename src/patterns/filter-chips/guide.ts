import type { PatternGuide } from "@/lib/catalog/guide-types";
export const filterChipsGuide = {
  steps: "인쇄와 공개를 함께 선택한 뒤 모두 해제로 전체 자료를 복원하세요.",
  use: ["조건을 조합해 탐색할 때", "적용된 조건을 보면서 일부만 해제할 때"],
  avoid: "선택지 수가 화면을 가득 채우면 원하는 조건을 찾기 어렵습니다.",
  accessibility: [
    "각 버튼은 눌림 상태를 aria-pressed로 알립니다.",
    "선택이 바뀌면 상태 영역에서 새 결과 개수를 확인할 수 있습니다.",
  ],
  alternative: {
    slug: "combobox",
    reason: "많은 후보 중 단일 항목을 고를 때는 검색 선택이 적합합니다.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 필터 칩 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
