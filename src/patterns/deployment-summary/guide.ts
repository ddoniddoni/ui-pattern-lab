import type { PatternGuide } from "@/lib/catalog/guide-types";

export const deploymentSummaryGuide = {
  steps:
    "서비스명 옆에 배포 환경을 두고 설치된 버전을 강조합니다. 아래에서 소스 브랜치와 커밋, 배포 시각을 확인합니다.",
  use: [
    "서비스별 운영 버전을 한눈에 확인할 때",
    "릴리스 기록에서 어떤 소스가 배포됐는지 알려 줄 때",
  ],
  avoid:
    "진행 중인 작업에는 현재 단계와 실패한 지점이 드러나는 별도 표시가 필요합니다.",
  accessibility: [
    "운영 환경을 색과 함께 글자로 명시합니다.",
    "브랜치와 커밋 아이콘에 이름을 붙이고 배포 시각의 기준 시간대를 표시합니다.",
  ],
  alternative: {
    slug: "step-indicator",
    reason: "배포 절차가 진행 중일 때 어느 단계까지 완료했는지 보여 줍니다.",
  },
  setup:
    "버전과 환경, 브랜치와 커밋을 문자열로 전달합니다. deployedAt은 시간대를 포함한 ISO 시각으로 지정하며 한국 시간으로 표시합니다. 아이콘은 lucide-react를 사용합니다.",
} satisfies PatternGuide;
