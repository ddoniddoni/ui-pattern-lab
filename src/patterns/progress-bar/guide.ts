import type { PatternGuide } from "@/lib/catalog/guide-types";

export const progressBarGuide = {
  steps:
    "인쇄를 시작한 다음 일시정지하고 표시된 장수를 확인하세요. 이어서 인쇄하면 남은 장부터 진행하며, 완료 후 처음부터 다시 실행할 수 있습니다.",
  use: [
    "처리할 전체 수량과 완료 수량을 모두 알 때",
    "여러 장을 인쇄하는 동안 잠시 멈추거나 재개할 때",
  ],
  avoid:
    "전체 작업량을 모르는데 임의의 백분율을 표시하면 완료 시점에 대한 잘못된 기대를 만듭니다.",
  accessibility: [
    "라벨이 연결된 progress에 전체 장수와 완료 장수를 전달합니다.",
    "상태 영역은 시작, 정지, 완료처럼 단계가 바뀔 때만 갱신합니다. 매 장의 변화는 막대와 숫자로 확인할 수 있습니다.",
  ],
  alternative: {
    slug: "loading-button",
    reason:
      "끝나는 시점만 알 수 있는 짧은 저장 작업에는 로딩 버튼을 사용하세요.",
  },
  setup:
    "max에는 양의 전체 수량을, value에는 완료 수량을 전달합니다. 예제는 로컬 타이머로 0.5초에 한 장씩 인쇄를 재현합니다.",
} satisfies PatternGuide;
