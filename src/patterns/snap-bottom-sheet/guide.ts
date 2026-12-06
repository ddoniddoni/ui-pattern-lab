import type { PatternGuide } from "@/lib/catalog/guide-types";

export const snapBottomSheetGuide = {
  steps:
    "손잡이를 천천히 끌어 세 높이를 비교하세요. 위로 빠르게 밀어 목록을 펼치고 카테고리를 고르면 이번 달 지출이 바뀝니다.",
  use: [
    "지도나 그래프를 보면서 목록의 높이를 조절할 때",
    "요약에서 세부 항목까지 한 화면에서 탐색할 때",
  ],
  avoid: "여러 필드를 오가며 입력하는 긴 양식은 별도 화면에서 다루세요.",
  accessibility: [
    "손잡이를 누르면 높이가 바뀝니다. 위아래 방향키로 한 단계씩, Home과 End로 최소 또는 최대 높이로 이동합니다.",
    "닫기 버튼이나 Escape로 닫으면 카테고리 선택 버튼으로 돌아갑니다. 동작 줄이기를 켜면 즉시 이동합니다.",
  ],
  alternative: {
    slug: "drawer",
    reason:
      "넓은 화면에서 본문과 보조 옵션을 나란히 배치하려면 옆에서 여는 패널을 사용하세요.",
  },
  setup:
    "세 탭의 파일을 같은 폴더에 두세요. 시트는 position이 relative인 부모의 높이를 기준으로 움직입니다. height에 0, 25, 55, 90을 전달하고 onHeightChange에서 상태를 갱신하세요.",
} satisfies PatternGuide;
