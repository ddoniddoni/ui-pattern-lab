import type { PatternGuide } from "@/lib/catalog/guide-types";

export const stepIndicatorGuide = {
  steps:
    "완료한 접수 단계에 체크 표시를 넣고 현재 검토 단계의 번호와 이름을 강조합니다. 남은 단계는 순서대로 이어집니다.",
  use: [
    "순서가 정해진 신청 절차를 안내할 때",
    "주문이 어느 단계까지 처리됐는지 알려 줄 때",
  ],
  avoid:
    "진행 단계를 알 수 없거나 각 단계로 이동해야 할 때는 이 표시기만으로 안내하기 어렵습니다.",
  accessibility: [
    "순서가 있는 목록에 절차 이름을 붙입니다.",
    "현재 항목에 aria-current를 step으로 지정해 보조 기술이 위치를 알 수 있습니다.",
  ],
  alternative: {
    slug: "progress-bar",
    reason: "진척도를 수치로 계산할 수 있다면 진행 막대가 적합합니다.",
  },
  setup:
    "lucide-react를 사용합니다. steps에 고유한 단계명을 순서대로 넣고 current에 현재 단계명을 전달하세요. 짧은 이름을 3~5개 사용할 때 읽기 좋습니다.",
} satisfies PatternGuide;
