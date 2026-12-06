import type { PatternGuide } from "@/lib/catalog/guide-types";
export const drawerGuide = {
  steps: "보기 설정을 열고 수정 날짜 표시를 바꾼 뒤 닫으세요.",
  use: [
    "목록의 맥락을 유지한 채 표시 옵션을 바꿀 때",
    "여러 설정을 한쪽 작업 공간에 묶을 때",
  ],
  avoid: "즉시 결정할 한 가지 질문에는 패널이 과하게 넓습니다.",
  accessibility: [
    "닫기를 누르거나 Escape를 누르면 호출 버튼으로 돌아갑니다.",
    "모달형 패널을 연 동안 Tab은 패널 안에서 순환합니다.",
  ],
  alternative: {
    slug: "modal-dialog",
    reason: "결정에 집중해야 한다면 확인 창에서 선택지를 제시하세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 드로어 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
