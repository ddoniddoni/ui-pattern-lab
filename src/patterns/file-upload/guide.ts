import type { PatternGuide } from "@/lib/catalog/guide-types";
export const fileUploadGuide = {
  steps:
    "PNG 또는 JPEG를 선택하거나 끌어놓으세요. 제거 후 같은 파일을 다시 고를 수 있습니다.",
  use: ["자료집 표지 파일을 지정할 때", "형식과 용량을 선택 직후 점검할 때"],
  avoid: "외부 저장 완료로 보이는 안내는 로컬 선택 단계와 혼동됩니다.",
  accessibility: [
    "드래그 대신 라벨이 연결된 파일 입력을 키보드로 사용할 수 있습니다.",
    "형식과 크기 제한을 안내하고 제거 후 파일 입력으로 포커스를 돌립니다.",
  ],
  alternative: {
    slug: "form-validation",
    reason: "여러 필드와 함께 검사할 때는 제출 시 오류 요약을 추가하세요.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 파일 선택 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
