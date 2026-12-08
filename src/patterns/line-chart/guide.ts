import type { PatternGuide } from "@/lib/catalog/guide-types";

export const lineChartGuide = {
  steps:
    "차트를 누른 채 좌우로 움직이면 위쪽에 그날의 지출과 하루 평균과의 차이가 표시됩니다. 원하는 날짜에서 손을 떼면 선택이 유지되고, 끌던 중 Escape를 누르면 원래 날짜로 돌아갑니다.",
  use: [
    "기간에 따라 바뀌는 값의 흐름과 특정 날짜의 정확한 값을 함께 보여줄 때",
    "작은 화면에서 축 눈금 대신 손가락으로 원하는 시점을 찾게 할 때",
  ],
  avoid:
    "항목끼리 크기를 비교하거나 순서가 없는 분류를 보여줄 때는 선으로 잇지 말고 막대나 순위 목록을 사용하세요.",
  accessibility: [
    "차트에 포커스를 두고 좌우 방향키로 하루씩, Page Up과 Page Down으로 일주일씩, Home과 End로 처음과 마지막 날로 이동하세요. 화면 읽기 도구는 날짜와 금액을 함께 읽습니다.",
    "표로 보기를 열면 같은 자료를 날짜와 금액의 표로 확인할 수 있습니다. 평균보다 많고 적음은 색과 함께 화살표와 문장으로 알려 줍니다.",
  ],
  alternative: {
    slug: "data-table",
    reason:
      "흐름보다 정확한 값을 찾거나 여러 기준으로 정렬해야 한다면 데이터 테이블이 적합합니다.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. points에 label과 value를, 축에 보일 지점에는 tick을 넣습니다. index와 onIndexChange로 선택한 지점을 관리하고, formatValue로 화면 읽기 도구가 읽을 값의 형식을, reference로 평균 같은 기준선을 지정하세요.",
} satisfies PatternGuide;
