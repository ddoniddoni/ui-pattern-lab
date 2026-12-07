import type { PatternGuide } from "@/lib/catalog/guide-types";

export const usageGaugeGuide = {
  steps:
    "원의 채워진 비율은 전체 저장 공간 중 사용 중인 비율입니다. 오른쪽에 실제 사용량과 한도, 남은 용량을 함께 표시합니다.",
  use: [
    "저장 공간이나 월별 요청 한도를 안내할 때",
    "계정별 할당량을 한눈에 파악할 때",
  ],
  avoid:
    "완료까지 걸리는 시간이나 작업 진행 상황을 보여 주려면 진행 막대를 사용하세요.",
  accessibility: [
    "백분율과 용량을 텍스트로 표시하고 장식용 원은 보조 기술에서 숨깁니다.",
    "한도를 넘기면 초과량과 초과 문구를 함께 제공합니다.",
  ],
  alternative: {
    slug: "progress-bar",
    reason: "작업이 완료되기까지 진행률이 계속 바뀌는 경우에 사용합니다.",
  },
  setup:
    "used와 limit에 같은 단위의 사용량과 한도를, unit에 단위 이름을 전달하세요. 한도를 초과하면 원은 끝까지 채우고 수치는 실제 비율로 유지합니다.",
} satisfies PatternGuide;
