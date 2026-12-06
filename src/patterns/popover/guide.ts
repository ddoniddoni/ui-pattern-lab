import type { PatternGuide } from "@/lib/catalog/guide-types";
export const popoverGuide = {
  steps: "라벨 색상을 열어 색을 선택하거나 빈 곳을 눌러 닫으세요.",
  use: [
    "누른 항목 바로 옆에서 짧은 선택을 할 때",
    "현재 값을 확인하면서 라벨을 바꿀 때",
  ],
  avoid: "여러 단계를 진행해야 하는 입력은 작은 창에 담기 어렵습니다.",
  accessibility: [
    "트리거가 펼침 상태를 알리고 다시 누르면 닫힙니다.",
    "Escape나 색상 선택 후 호출 버튼으로 돌아갑니다.",
  ],
  alternative: {
    slug: "drawer",
    reason: "여러 옵션을 조정하려면 옆 패널에 공간을 확보하세요.",
  },
  setup:
    "component.tsx와 demo.tsx를 같은 폴더에 두고 상위 폴더에 Placement 탭의 use-popup-placement.ts를 저장하세요. demo.tsx의 기본 컴포넌트를 렌더링하세요.",
} satisfies PatternGuide;
