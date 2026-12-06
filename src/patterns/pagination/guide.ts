import type { PatternGuide } from "@/lib/catalog/guide-types";
export const paginationGuide = {
  steps: "다음이나 페이지 번호를 골라 표시되는 자료 범위를 확인하세요.",
  use: [
    "결과 묶음의 위치를 기억해야 할 때",
    "처음이나 마지막 페이지로 바로 이동할 때",
  ],
  avoid: "자료가 몇 건뿐인 목록을 나누면 읽는 흐름이 끊어집니다.",
  accessibility: [
    "현재 번호에 aria-current를 표시합니다.",
    "처음의 이전과 마지막의 다음을 비활성화하고 표시 범위를 알립니다.",
  ],
  alternative: {
    slug: "filter-chips",
    reason: "결과 자체를 줄이려면 조건 필터를 제공하세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 페이지네이션 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
