import type { PatternMeta } from "@/lib/catalog/types";

export const lineChart = {
  slug: "line-chart",
  status: "ready",
  titleKo: "라인 차트",
  titleEn: "Interactive line chart",
  categoryId: "data",
  summary: "선을 따라 좌우로 움직이며 날짜별 금액과 변화를 확인합니다.",
  aliases: [
    "선 그래프",
    "꺾은선 그래프",
    "추이 차트",
    "스크럽 차트",
    "line graph",
    "scrub chart",
  ],
  tags: ["차트", "그래프", "지출", "드래그", "데이터 시각화"],
  demo: { mode: "inline", minHeight: 540 },
} as const satisfies PatternMeta;
