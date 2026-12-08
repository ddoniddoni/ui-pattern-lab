import type { PatternMeta } from "@/lib/catalog/types";

export const donutChart = {
  slug: "donut-chart",
  status: "ready",
  titleKo: "도넛 차트",
  titleEn: "Donut chart",
  categoryId: "metrics",
  summary:
    "전체에서 항목별 비중을 고리 모양으로 보여 주고 항목을 골라 값을 자세히 봅니다.",
  aliases: [
    "도넛 그래프",
    "파이 차트",
    "원형 차트",
    "원 그래프",
    "donut chart",
    "pie chart",
  ],
  tags: ["차트", "비중", "데이터 시각화", "주문", "인쇄소", "키보드"],
  demo: { mode: "inline", minHeight: 640 },
} as const satisfies PatternMeta;
