import type { PatternGuide } from "@/lib/catalog/guide-types";

export const emailInputGuide = {
  steps:
    "아이디 뒤에 @를 입력하면 자주 쓰는 도메인 목록이 열리고, 글자를 더 치면 앞부분이 맞는 도메인만 남습니다. 방향키로 고르고 Enter나 Tab으로 넣으세요. Escape는 입력한 값을 두고 목록만 닫습니다. lake@gmial.com처럼 한두 글자 틀린 도메인을 넣고 입력란을 떠나면 바꾸기 버튼이 나타나고, 목록에 없는 도메인은 그대로 받습니다.",
  use: [
    "가입이나 예약에서 확인 메일을 받을 주소를 입력받을 때",
    "사용자 대부분이 몇 가지 메일 서비스를 쓰고 있어 도메인을 골라 넣는 편이 빠를 때",
  ],
  avoid:
    "도메인을 별도 선택 상자로 나누지 마세요. 붙여넣기와 비밀번호 관리자의 자동 채우기가 깨지고, 목록에 없는 회사나 학교 도메인을 입력하기 어려워집니다.",
  accessibility: [
    "입력란은 콤보박스 역할을 갖고 aria-activedescendant로 고른 도메인을 알려 줍니다. 포커스는 입력란에 머물러 계속 타이핑할 수 있습니다.",
    "제안 개수와 오타 안내는 입력란 아래 메시지 한 줄로 차분히 알립니다. 바꾸기 버튼은 'gmail.com으로 바꾸기'처럼 누른 뒤의 결과를 이름으로 가지며, 바꾼 뒤에는 입력란으로 포커스를 돌려줍니다.",
  ],
  alternative: {
    slug: "combobox",
    reason:
      "정해진 후보 중 하나만 골라야 한다면 직접 입력보다 콤보박스가 적합합니다.",
  },
  setup:
    "component.tsx, demo.tsx, email-input.css를 같은 폴더에 두고 상위 폴더에 use-popup-placement.ts를 저장하세요. value와 onChange로 입력값을 관리하고 domains에 자주 쓰는 도메인을 많이 쓰는 순서로 전달합니다. 전각 ＠와 앞뒤 공백은 onChange 전에 정리됩니다. 제출할 때 suggestDomain으로 오타 여부를 한 번 더 확인하고, 형식 오류는 error로 넘기세요.",
} satisfies PatternGuide;
