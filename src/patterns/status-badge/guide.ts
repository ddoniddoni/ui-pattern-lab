import type { PatternGuide } from "@/lib/catalog/guide-types";

export const statusBadgeGuide = {
  steps:
    "결재 문서의 네 가지 상태를 아이콘과 짧은 텍스트로 표시합니다. 같은 상태는 어느 화면에서도 같은 색과 표현을 씁니다.",
  use: [
    "문서 제목 옆에 승인 결과를 표시할 때",
    "여러 항목의 상태를 한눈에 구별할 때",
  ],
  avoid: "상태를 직접 바꿔야 할 때는 선택 메뉴를 함께 제공하세요.",
  accessibility: [
    "아이콘을 보조 기술에서 숨겨 상태 이름을 한 번만 읽습니다.",
    "각 상태에 서로 다른 텍스트를 넣어 색에만 의존하지 않습니다.",
  ],
  alternative: {
    slug: "selection-menu",
    reason: "사용자가 직접 상태를 지정할 때는 선택 메뉴를 사용합니다.",
  },
  setup:
    "lucide-react 아이콘을 사용합니다. tone에 success, review, pending, error 중 하나를 지정하고 배지 안에 상태 이름을 넣으세요.",
} satisfies PatternGuide;
