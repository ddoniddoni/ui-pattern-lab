import type { PatternGuide } from "@/lib/catalog/guide-types";
export const textFieldGuide = {
  steps: "한 글자를 입력하고 필드를 벗어난 뒤 두 글자 이상으로 수정하세요.",
  use: ["자유 형식의 제목을 받을 때", "필드 하나의 형식이나 길이를 설명할 때"],
  avoid: "미리 정해진 값만 받는 곳에 자유 입력을 허용하면 오타가 늘어납니다.",
  accessibility: [
    "라벨에 필수 여부를 표시하고 안내 문구를 입력과 연결합니다.",
    "오류를 aria-invalid와 설명으로 전달하고 잠금 시 입력을 비활성화합니다.",
  ],
  alternative: { slug: "select", reason: "정해진 값은 목록으로 제시하세요." },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 텍스트 입력 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
