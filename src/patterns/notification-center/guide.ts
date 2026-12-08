import type { PatternGuide } from "@/lib/catalog/guide-types";

export const notificationCenterGuide = {
  steps:
    "종 버튼을 누르면 알림함이 열리고 알림이 오늘, 어제, 이전으로 묶여 보입니다. 알림을 누르면 읽음으로 바뀌고 그 화면으로 이동해요. 줄 끝의 X로 지우면 그 자리에 되돌리기가 5초 동안 남고, 모두 읽음은 읽지 않은 알림을 한 번에 처리합니다. 새 알림 받기를 누르고 3초 안에 알림함을 열어 두면 목록 맨 위에 새 알림 버튼이 떠요.",
  use: [
    "작업 완료, 승인, 결제처럼 나중에 확인해도 되는 소식이 여러 개 쌓일 때",
    "사용자가 하던 일을 멈추지 않고 원할 때 한곳에서 몰아 읽고 정리하게 할 때",
  ],
  avoid:
    "지금 바로 결정해야 하는 오류나 위험 안내를 알림함에만 넣지 마세요. 사용자가 종 버튼을 열기 전까지 보지 못하므로 화면 안의 안내나 확인 창으로 알려야 합니다.",
  accessibility: [
    "종 버튼은 “알림, 읽지 않음 3개”처럼 개수까지 읽히고, 열면 패널 제목으로 포커스가 옮겨 갑니다. Escape나 바깥 누르기로 닫으면 종 버튼으로 포커스를 돌려줍니다. 탭은 방향키, Home, End로 바꿉니다.",
    "새 알림, 모두 읽음 개수, 지우기와 되돌리기는 polite 알림 영역으로 한 번씩만 전합니다. 패널이 열려 있을 때 온 알림은 목록을 밀지 않고 새 알림 버튼에 모아 두며, 누르면 새 알림으로 포커스를 옮깁니다.",
  ],
  alternative: {
    slug: "toast",
    reason:
      "방금 끝난 작업의 결과처럼 한 번 보고 지나갈 소식 하나라면 토스트로 짧게 알리세요.",
  },
  setup:
    "component.tsx, demo.tsx, notification-center.css를 같은 폴더에 두고 상위 폴더에 Placement 탭의 use-popup-placement.ts를 저장하세요. items에 id, title, detail, date, time, read를 넘기고 today에 기준 날짜를 주면 날짜별로 묶습니다. onRead, onReadAll, onDismiss, onUndoDismiss로 목록 상태를 바꾸고, onUndoDismiss가 알려 주는 index 자리에 알림을 다시 넣으세요. 패널이 열려 있는 동안 items에 새 id가 들어오면 새 알림 버튼에 모아 둡니다.",
} satisfies PatternGuide;
