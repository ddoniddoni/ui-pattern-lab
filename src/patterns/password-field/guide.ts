import type { PatternGuide } from "@/lib/catalog/guide-types";

export const passwordFieldGuide = {
  steps:
    "새 비밀번호를 입력하면 아직 맞추지 못한 조건 중 첫 번째가 입력란 아래 한 줄로 나타나고, 맞추면 다음 조건으로 바뀝니다. 눈 모양 버튼으로 입력한 글자를 보거나 숨길 수 있어요. 확인란에 같은 비밀번호를 입력하면 일치 여부가 표시되고, 설정 버튼을 누르면 예제 안에서만 완료됩니다.",
  use: [
    "회원가입이나 비밀번호 변경에서 새 비밀번호를 정할 때",
    "로그인처럼 기존 비밀번호를 입력받을 때. 이때는 autoComplete에 current-password를 지정합니다.",
  ],
  avoid:
    "붙여넣기를 막거나 입력 글자 수를 짧게 제한하지 마세요. 비밀번호 관리자를 쓰는 사람이 긴 비밀번호를 넣지 못하게 됩니다.",
  accessibility: [
    "보기 버튼은 눌림 상태로 표시 여부를 알려 주고, 입력란과 같은 크기의 영역 안에서 44px 터치 영역을 가집니다.",
    "Caps Lock과 한글 입력 안내, 맞추지 못한 조건, 일치 여부를 색뿐 아니라 아이콘과 문장으로 전달합니다. 제출할 때 첫 번째 문제가 있는 입력란으로 포커스를 옮깁니다.",
  ],
  alternative: {
    slug: "form-validation",
    reason:
      "여러 입력란을 한 번에 검증하고 오류 요약을 보여 줘야 한다면 폼 검증 패턴을 함께 사용하세요.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. value와 onChange로 입력값을 관리하고 autoComplete에 new-password 또는 current-password를 지정합니다. 새 비밀번호에 rules를 전달하면 입력을 시작한 뒤 맞추지 못한 첫 번째 조건을 메시지 줄에 보여 줍니다. 조건은 중요한 순서로 넣고, 처음에는 보이지 않으므로 hint에 핵심 조건을 적어 두세요. 확인란에는 error와 success를 전달하세요. 새 비밀번호 폼에는 아이디를 담은 숨은 username 입력을 함께 두면 비밀번호 관리자가 계정을 구분합니다.",
} satisfies PatternGuide;
