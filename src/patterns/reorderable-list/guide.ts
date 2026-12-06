import type { PatternGuide } from "@/lib/catalog/guide-types";

export const reorderableListGuide = {
  steps:
    "가벼운 산책의 손잡이를 맨 위로 끌어보세요. 다른 활동이 자리를 비키면서 시작 시간이 바뀝니다. 놓은 뒤 되돌리기를 누르면 직전 순서로 돌아갑니다.",
  use: [
    "일과나 재생 목록의 실행 순서를 직접 정할 때",
    "즐겨찾기나 할 일의 우선순위를 자주 바꿀 때",
  ],
  avoid:
    "금액이나 날짜처럼 정해진 기준으로 정렬할 때는 정렬 기준을 직접 선택하게 하세요.",
  accessibility: [
    "옮길 항목과 원하는 위치의 손잡이를 차례로 누르면 드래그 없이 이동할 수 있습니다.",
    "손잡이에서 위아래 방향키나 Home, End로 위치를 고르세요. Enter 또는 Space로 확정하고 Escape로 취소합니다.",
  ],
  alternative: {
    slug: "data-table",
    reason:
      "여러 속성을 기준으로 정렬하고 비교할 때는 열 제목을 선택할 수 있는 표가 적합합니다.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. 각 항목의 id는 고유하게 유지합니다. renderItem으로 행을 그린 뒤 onChange에서 새 순서의 배열을 저장하세요.",
} satisfies PatternGuide;
