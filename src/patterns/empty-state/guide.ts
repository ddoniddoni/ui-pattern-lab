import type { PatternGuide } from "@/lib/catalog/guide-types";
export const emptyStateGuide = {
  steps:
    "샘플 노트를 추가한 뒤 없는 이름을 검색하고 검색어를 지워 목록을 복원하세요.",
  use: [
    "첫 사용자가 무엇을 시작할지 모를 때",
    "검색 조건 때문에 목록이 비어 있을 때",
  ],
  avoid: "일시적인 로딩 중에 빈 목록 안내를 보이면 잘못된 조작을 유도합니다.",
  accessibility: [
    "빈 이유를 제목과 설명으로 제공합니다.",
    "샘플 추가와 검색어 지우기는 키보드로 실행 가능한 버튼입니다.",
  ],
  alternative: {
    slug: "skeleton",
    reason: "결과가 도착하기 전에는 대기 상태를 표시하세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 빈 상태 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
