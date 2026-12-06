import type { PatternGuide } from "@/lib/catalog/guide-types";
export const tooltipGuide = {
  steps: "상단 고정 버튼에 포인터나 포커스를 두고 Escape로 설명을 닫으세요.",
  use: [
    "이미 이름이 있는 도구의 효과를 설명할 때",
    "짧은 보조 설명을 필요할 때만 표시할 때",
  ],
  avoid: "필수 안내가 터치 화면의 호버에만 의존하면 내용을 놓칩니다.",
  accessibility: [
    "버튼에는 설명과 별도로 상단 고정이라는 이름이 있습니다.",
    "같은 설명을 aria-describedby로 연결하고 Escape로 숨길 수 있습니다.",
  ],
  alternative: {
    slug: "popover",
    reason: "안내 안에서 값을 선택할 때는 팝오버를 사용하세요.",
  },
  setup:
    "component.tsx와 demo.tsx를 같은 폴더에 두고 상위 폴더에 Placement 탭의 use-popup-placement.ts를 저장하세요. demo.tsx의 기본 컴포넌트를 렌더링하세요.",
} satisfies PatternGuide;
