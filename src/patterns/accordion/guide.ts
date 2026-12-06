import type { PatternGuide } from "@/lib/catalog/guide-types";
export const accordionGuide = {
  steps: "준비물과 오시는 길을 각각 열고 다시 눌러 접으세요.",
  use: ["안내의 일부만 선택해서 읽을 때", "두 답변을 함께 펼쳐 비교할 때"],
  avoid: "절차를 빠짐없이 읽어야 한다면 중요한 단계를 접지 마세요.",
  accessibility: [
    "제목 안의 버튼은 Enter와 Space로 작동합니다.",
    "펼침 상태와 제어 영역을 연결하고 접힌 답을 숨깁니다.",
  ],
  alternative: {
    slug: "tabs",
    reason: "한 주제만 표시하는 고정 공간에는 탭이 적합합니다.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 아코디언 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
