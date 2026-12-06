import type { PatternGuide } from "@/lib/catalog/guide-types";
export const dataTableGuide = {
  steps:
    "자료명과 쪽수 열 제목을 눌러 정렬하세요. 없는 자료명을 입력해 빈 결과를 확인하세요.",
  use: [
    "여러 자료의 같은 속성을 비교할 때",
    "쪽수와 이름을 기준으로 순서를 바꿀 때",
  ],
  avoid: "긴 본문을 표의 좁은 셀에 담으면 읽기 어렵습니다.",
  accessibility: [
    "열과 행 제목을 지정하고 정렬 방향을 aria-sort로 전달합니다.",
    "좁은 화면에서는 표의 스크롤 영역에 키보드 포커스를 둘 수 있습니다.",
  ],
  alternative: {
    slug: "pagination",
    reason: "행이 많아지면 페이지를 나누어 탐색량을 줄이세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 데이터 테이블 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
