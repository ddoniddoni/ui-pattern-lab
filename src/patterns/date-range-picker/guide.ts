import type { PatternGuide } from "@/lib/catalog/guide-types";

export const dateRangePickerGuide = {
  steps:
    "날짜 하나를 누르고 다른 날짜 위로 포인터를 옮겨 보세요. 숙박 일수에 따라 호수의 빛이 달라집니다. 두 번째 날짜를 누르거나 처음부터 두 날짜 사이를 드래그하면 기간이 정해집니다. 모바일에서는 양쪽 날짜를 차례로 탭하세요.",
  use: [
    "숙소를 예약할 때 입실일과 퇴실일 사이의 숙박 일수를 확인하려는 경우",
    "휴가나 대여 기간에 선택할 수 없는 날이 끼어 있는지 살펴볼 때",
  ],
  avoid:
    "생일처럼 날짜를 하나만 입력한다면 시작과 끝을 구분할 필요가 없습니다.",
  accessibility: [
    "방향키로 하루 또는 한 주씩 이동합니다. Home과 End는 주의 양 끝으로, Page Up과 Page Down은 한 달씩 이동합니다. Shift를 함께 누르면 연도가 바뀝니다.",
    "Enter나 스페이스로 두 날짜를 고릅니다. 순서를 바꿔도 이른 날이 입실일이 됩니다. 선택 도중 Escape를 누르면 이전 일정으로 돌아갑니다.",
  ],
  alternative: {
    slug: "select",
    reason:
      "정해진 주말 일정 몇 개 중 하나를 고른다면 셀렉트로 날짜와 일수를 함께 제시할 수 있습니다.",
  },
  setup:
    "component.tsx, demo.tsx, calendar.ts를 같은 폴더에 저장하고 demo.tsx의 기본 컴포넌트를 렌더링하세요. 산장 그림은 public에 lodge-sunset.webp와 lodge-moonlight.webp로 넣으세요.",
} satisfies PatternGuide;
