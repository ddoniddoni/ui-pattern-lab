import type { PatternGuide } from "@/lib/catalog/guide-types";

export const swipeActionsGuide = {
  steps:
    "알림을 왼쪽으로 조금 밀면 보관 버튼이 나타납니다. 더 밀어 ‘놓으면 보관’이 보일 때 놓아 보세요. 되돌리기를 누르면 마지막에 보관한 알림부터 원래 자리로 돌아옵니다.",
  use: [
    "받은 알림이나 메일을 목록에서 빠르게 정리할 때",
    "반복하는 작업을 손쉽게 취소할 수 있을 때",
  ],
  avoid:
    "결제 확정이나 영구 삭제처럼 복구하기 어려운 동작은 한 번의 밀기만으로 실행하지 마세요.",
  accessibility: [
    "행을 누르면 보관 버튼이 열립니다. Enter, 스페이스, 왼쪽 방향키를 쓰면 보관 버튼으로 포커스가 이동합니다. Escape나 오른쪽 방향키로 닫을 수 있습니다.",
    "보관 후 포커스는 되돌리기로, 복원 후에는 해당 알림으로 이동합니다. 되돌리기에는 시간 제한이 없습니다.",
  ],
  alternative: {
    slug: "selection-menu",
    reason:
      "한 행에서 여러 설정 중 하나를 선택하려면 선택 메뉴로 현재 값과 선택지를 보여주세요.",
  },
  setup:
    "Component, Usage, Styles 탭의 파일을 한 폴더에 저장하세요. open과 onOpenChange로 열린 행을 관리하고 onAction에 보관 동작을 연결하세요. 행 안에는 텍스트와 아이콘 같은 표시용 내용을 넣으세요.",
} satisfies PatternGuide;
