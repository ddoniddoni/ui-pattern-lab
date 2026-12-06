import type { PatternGuide } from "@/lib/catalog/guide-types";
export const modalGuide = {
  steps:
    "‘노트 보관하기’를 열고 ‘보관’을 누르면 노트가 보관됨 상태로 바뀝니다. ‘보관 해제하기’로 다시 꺼낼 수 있습니다.",
  use: [
    "작성하던 내용을 지우기 전에 사용자의 결정을 확인할 때",
    "노트를 보관하기 전 결과와 되돌리는 방법을 짧게 알릴 때",
  ],
  avoid: "단순한 저장 완료 안내에 확인 창을 띄우면 매번 작업이 중단됩니다.",
  accessibility: [
    "열릴 때 취소 버튼에 포커스를 둡니다. Enter로 열자마자 중요한 작업을 실수로 확정할 가능성을 줄입니다.",
    "Tab과 Shift+Tab은 창 안의 두 버튼을 순환합니다. Escape나 취소로 닫으면 원래 버튼으로 포커스가 돌아갑니다.",
    "창의 제목과 설명은 dialog에 연결되어 보조 기술이 현재 결정을 읽을 수 있습니다.",
  ],
  alternative: {
    slug: "toast",
    reason: "추가 결정 없이 방금 마친 작업만 알려 주려면 토스트를 사용합니다.",
  },
  setup:
    "확인 창을 브라우저 화면 안에 가두는 이 예제는 독립 문서를 iframe으로 엽니다. 예제만 실행할 때는 demo.tsx의 기본 내보내기를 직접 렌더링할 수 있습니다.",
} satisfies PatternGuide;
