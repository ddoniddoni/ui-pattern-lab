import type { PatternMeta } from "@/lib/catalog/types";

export const metricCard = {
  slug: "metric-card",
  status: "ready",
  titleKo: "지표 카드",
  titleEn: "Metric card",
  categoryId: "metrics",
  summary: "핵심 수치와 전월 대비 변화, 최근 추이를 함께 보여줍니다.",
  aliases: ["KPI 카드", "핵심 지표", "통계 카드"],
  tags: ["매출", "증감률", "추세", "대시보드", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 320,
  },
} as const satisfies PatternMeta;
