import type { PatternGuide } from "@/lib/catalog/guide-types";

export const kanbanBoardGuide = {
  steps:
    "카페 메뉴판의 손잡이를 인쇄 중 열로 끌어 보세요. 끄는 동안 놓일 자리가 비워집니다. 인쇄 중 열이 3개로 차면 더 넣을 수 없다고 알려 주고 원래 자리로 돌려 놓습니다. 좁은 화면에서는 보드를 옆으로 넘기거나 카드의 옮기기 메뉴로 열을 바꿔 보세요.",
  use: [
    "주문이나 업무가 접수, 진행, 완료처럼 정해진 단계를 차례로 지날 때",
    "단계마다 동시에 맡을 수 있는 일의 수를 제한하고 한눈에 보고 싶을 때",
  ],
  avoid:
    "단계가 하나뿐이거나 순서만 바꾸면 되는 목록이라면 열을 나누지 말고 순서 바꾸기 목록을 쓰세요. 열이 너무 많으면 좁은 화면에서 넘겨 보기 어렵습니다.",
  accessibility: [
    "손잡이에서 Space로 카드를 들고 위아래 방향키로 순서를, 좌우 방향키로 열을 고른 뒤 Space로 놓습니다. Escape는 원래 자리로 돌립니다. 들기, 이동, 놓기, 취소는 인쇄 중 열 2번째처럼 열 이름과 순서로 알립니다.",
    "끌기가 어려우면 카드마다 있는 옮기기 메뉴로 열을 고를 수 있습니다. 가득 찬 열은 메뉴에서 가득 참으로 표시하고 고를 수 없게 합니다.",
  ],
  alternative: {
    slug: "reorderable-list",
    reason:
      "상태 구분 없이 한 목록의 우선순위만 바꾸면 될 때는 순서 바꾸기 목록이 더 단순합니다.",
  },
  setup:
    "네 탭의 파일을 같은 폴더에 두세요. columns에 열의 id, 제목, 필요하면 limit를 주고 cards에는 id, columnId, title을 둡니다. onMove로 받은 카드 id, 열 id, 순서를 kanban-move.ts의 moveCard에 넘겨 새 배열을 저장하세요. renderCard로 카드 안 내용을 그립니다.",
} satisfies PatternGuide;
