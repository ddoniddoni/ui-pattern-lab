import type { PatternMeta } from "@/lib/catalog/types";

export const activityHeatmap = {
  slug: "activity-heatmap",
  status: "ready",
  titleKo: "활동 히트맵",
  titleEn: "Activity heatmap",
  categoryId: "data",
  summary:
    "1년의 날짜별 활동량을 색 칸으로 훑어보고 고른 날의 수와 요일을 확인합니다.",
  aliases: [
    "히트맵",
    "잔디",
    "활동 그래프",
    "기여 그래프",
    "달력 히트맵",
    "contribution graph",
    "calendar heatmap",
  ],
  tags: ["차트", "데이터 시각화", "달력", "주문", "인쇄소", "키보드"],
  demo: { mode: "inline", minHeight: 640 },
} as const satisfies PatternMeta;
