import type { PatternGuide } from "@/lib/catalog/guide-types";
export const loadingButtonGuide = {
  steps:
    "다음 저장 실패 재현을 선택하고 초안을 저장하세요. 오류가 표시되면 다시 시도하세요.",
  use: [
    "클릭으로 시작한 작업의 완료를 기다릴 때",
    "같은 요청이 중복 실행되지 않아야 할 때",
  ],
  avoid: "페이지 전체 콘텐츠를 받는 동안 버튼만 바꾸면 대기 범위가 모호합니다.",
  accessibility: [
    "버튼은 실행 중 상태를 표시하고 연속 입력을 무시합니다.",
    "성공과 실패는 상태 영역의 글로 전달합니다.",
  ],
  alternative: {
    slug: "skeleton",
    reason: "목록 내용을 받는 중이라면 예상 위치에 뼈대를 표시하세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 로딩 버튼 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
