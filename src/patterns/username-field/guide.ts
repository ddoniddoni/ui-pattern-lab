import type { PatternGuide } from "@/lib/catalog/guide-types";

export const usernameFieldGuide = {
  steps:
    "아이디를 입력하면 아래 조건이 하나씩 체크됩니다. 조건을 모두 맞추고 잠시 기다리면 사용할 수 있는지 알려 줍니다. admin, lodge, mistlake, guest01은 이미 사용 중인 예시 아이디예요. 한/영 키가 한글 상태라면 입력란 아래에 안내가 나타납니다.",
  use: [
    "회원가입에서 다시 바꾸기 어려운 아이디를 정할 때",
    "형식 조건과 중복 여부를 제출 전에 미리 알려 주고 싶을 때",
  ],
  avoid:
    "이메일이나 휴대폰 번호로 로그인한다면 별도 아이디를 만들게 하지 말고 해당 형식의 입력을 사용하세요.",
  accessibility: [
    "입력란은 라벨, 안내 문구, 조건 목록과 연결되어 화면 읽기 도구가 함께 읽습니다. 조건마다 충족과 미충족을 글자로도 전달합니다.",
    "사용 가능 여부와 오류는 차분한 알림 영역으로 전달합니다. 제출할 때 문제가 있으면 입력란으로 포커스를 옮기고, 색과 함께 아이콘과 문장으로 상태를 알려 줍니다.",
  ],
  alternative: {
    slug: "text-field",
    reason:
      "형식 규칙이나 중복 확인이 필요 없는 일반 입력에는 텍스트 입력이 적합합니다.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. value와 onChange로 입력값을 관리하고 rules에 조건 목록을 전달합니다. 중복 확인 결과는 status로, 제출 오류는 error로 넘기세요. ref를 전달하면 제출할 때 입력란으로 포커스를 옮길 수 있습니다.",
} satisfies PatternGuide;
