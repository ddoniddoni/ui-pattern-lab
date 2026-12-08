import type { PatternMeta } from "@/lib/catalog/types";

export const periodMetrics = {
  slug: "period-metrics",
  status: "ready",
  titleKo: "기간 전환 지표",
  titleEn: "Period metrics",
  categoryId: "metrics",
  summary:
    "오늘, 7일, 30일로 기간을 바꾸며 지표 네 개와 이전 기간 대비 변화를 함께 봅니다.",
  aliases: [
    "기간별 지표",
    "기간 비교 지표",
    "KPI 요약",
    "지표 묶음",
    "period comparison",
    "KPI overview",
  ],
  tags: ["산장", "예약", "증감률", "추이", "대시보드", "기간 선택"],
  demo: { mode: "inline", minHeight: 600 },
} as const satisfies PatternMeta;
