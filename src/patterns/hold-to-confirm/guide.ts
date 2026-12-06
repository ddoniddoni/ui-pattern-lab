import type { PatternGuide } from "@/lib/catalog/guide-types";

export const holdToConfirmGuide = {
  steps:
    "5만 원 모으기를 1.5초 동안 누르세요. 버튼이 다 채워지면 여행 저금통의 잔액이 50만 원으로 바뀝니다. 손을 일찍 떼거나 버튼 밖으로 옮기면 취소됩니다.",
  use: [
    "실수로 한 번 눌러 실행하기 쉬운 작업에 확인 단계를 둘 때",
    "작업의 대상과 결과를 한 화면에서 확인할 수 있을 때",
  ],
  avoid:
    "실행 전에 조건을 읽거나 여러 선택지를 비교해야 한다면 대화상자를 사용하세요.",
  accessibility: [
    "버튼에 포커스를 두고 Enter 또는 Space를 길게 누르세요. 키를 떼거나 Escape를 누르면 확정 전에 취소할 수 있습니다.",
    "두 단계로 확인을 선택하면 시간 제한 없이 다음 버튼으로 확정할 수 있습니다. 동작 줄이기 설정에서는 움직이는 채우기 효과를 생략합니다.",
  ],
  alternative: {
    slug: "modal-dialog",
    reason:
      "작업 결과와 주의 사항을 읽은 뒤 결정해야 할 때는 확인 대화상자가 적합합니다.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. label에 작업 이름을, onConfirm에 확정할 동작을 전달하세요. durationMs로 누르는 시간을 밀리초 단위로 조절하고 onReset으로 다시 체험할 수 있게 합니다.",
} satisfies PatternGuide;
