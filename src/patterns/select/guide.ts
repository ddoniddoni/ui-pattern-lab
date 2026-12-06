import type { PatternGuide } from "@/lib/catalog/guide-types";
export const selectGuide = {
  steps: "공간을 바꾸고 선택 잠금을 켜서 조작 가능 상태를 확인하세요.",
  use: ["후보가 짧고 이미 알려져 있을 때", "예약처럼 하나의 값만 허용할 때"],
  avoid: "긴 목록을 자주 탐색하면 적절한 항목까지 이동하기 어렵습니다.",
  accessibility: [
    "작업 공간 라벨과 네이티브 select를 연결합니다.",
    "선택 잠금이 켜지면 컨트롤의 disabled 상태가 전달됩니다.",
  ],
  alternative: {
    slug: "combobox",
    reason: "후보 이름 일부만 아는 사용자는 입력으로 범위를 좁힐 수 있습니다.",
  },
  setup:
    "두 TSX 파일을 같은 폴더에 두고 demo.tsx의 기본 컴포넌트를 렌더링하면 셀렉트 예제를 실행할 수 있습니다.",
} satisfies PatternGuide;
