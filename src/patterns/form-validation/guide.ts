import type { PatternGuide } from "@/lib/catalog/guide-types";
export const formValidationGuide = {
  steps:
    "빈 상태로 신청해 오류를 확인한 뒤 이름과 이메일을 수정해 다시 신청하세요.",
  use: [
    "여러 필드의 오류를 한 번에 안내할 때",
    "제출 전에 누락된 연락 정보를 확인할 때",
  ],
  avoid:
    "입력을 시작하기 전부터 모든 필드를 오류로 표시하면 안내를 읽기 어렵습니다.",
  accessibility: [
    "제출 오류가 있으면 첫 오류 입력에 포커스를 둡니다.",
    "오류 요약과 입력별 설명을 제공하며 성공을 상태로 알립니다.",
  ],
  alternative: {
    slug: "text-field",
    reason: "한 필드의 짧은 안내에는 텍스트 입력만으로 충분합니다.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 폼 검증 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
