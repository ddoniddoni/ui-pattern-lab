import type { PatternMeta } from "@/lib/catalog/types";

export const barChart = {
  slug: "bar-chart",
  status: "ready",
  titleKo: "막대 차트",
  titleEn: "Interactive bar chart",
  categoryId: "data",
  summary: "항목별 값을 막대로 비교하고 하나씩 골라 값과 변화를 확인합니다.",
  aliases: [
    "막대 그래프",
    "세로 막대 차트",
    "월별 차트",
    "컬럼 차트",
    "bar graph",
    "column chart",
  ],
  tags: ["차트", "그래프", "예약", "목표", "산장", "데이터 시각화"],
  demo: { mode: "inline", minHeight: 720 },
} as const satisfies PatternMeta;
