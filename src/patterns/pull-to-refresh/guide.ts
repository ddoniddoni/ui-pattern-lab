import type { PatternGuide } from "@/lib/catalog/guide-types";

export const pullToRefreshGuide = {
  steps:
    "포인트 내역을 아래로 당겨 원을 채우세요. ‘놓으면 새로고침’이 보일 때 놓으면 적립 내역 한 건과 잔액이 갱신됩니다. 조금만 당겼다가 놓으면 취소됩니다.",
  use: [
    "피드나 거래 내역에서 새 항목을 직접 확인할 때",
    "기존 목록을 읽는 중에 새 항목이 끼어들면 곤란할 때",
  ],
  avoid: "긴급 알림처럼 즉시 전달해야 하는 정보는 자동으로 갱신하세요.",
  accessibility: [
    "새로고침 버튼에 포커스를 두고 Enter나 Space를 눌러 같은 작업을 실행할 수 있습니다.",
    "상태 메시지가 진행 상황과 결과를 알립니다. 동작 줄이기를 켜면 회전 효과와 복귀 애니메이션을 생략합니다.",
  ],
  alternative: {
    slug: "loading-button",
    reason: "목록을 당기기 어려운 화면에서는 버튼에 진행 상태를 표시하세요.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두고 높이가 정해진 영역에 컴포넌트를 넣으세요. onRefresh에 비동기 갱신 함수를 전달하고, 인자로 받은 AbortSignal로 요청 취소를 처리하세요.",
} satisfies PatternGuide;
