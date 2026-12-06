import type { PatternGuide } from "@/lib/catalog/guide-types";
export const copyButtonGuide = {
  steps:
    "자료 번호 복사를 누르세요. 클립보드가 차단되면 원문을 선택해 복사하세요.",
  use: [
    "오타 없이 자료 번호를 옮길 때",
    "다른 앱에서 같은 문자열을 재사용할 때",
  ],
  avoid: "복사 요청을 보내기만 하고 성공으로 안내하면 실제 결과를 오해합니다.",
  accessibility: [
    "복사 결과를 상태 영역에서 읽을 수 있습니다.",
    "실패 시 라벨이 있는 원문 입력에 포커스를 두면 전체가 선택됩니다.",
  ],
  alternative: {
    slug: "toast",
    reason:
      "작업 위치와 떨어진 곳에서 결과를 짧게 알릴 때 토스트를 사용하세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 복사 버튼 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
