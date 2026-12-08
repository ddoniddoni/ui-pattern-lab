import type { PatternMeta } from "@/lib/catalog/types";

export const bulletChart = {
  slug: "bullet-chart",
  status: "ready",
  titleKo: "목표 대비 막대",
  titleEn: "Bullet chart",
  categoryId: "metrics",
  summary:
    "실적 막대를 목표 눈금과 부족, 보통, 좋음 구간 위에 겹쳐 지표마다 한 줄로 비교합니다.",
  aliases: [
    "불릿 차트",
    "목표 달성 막대",
    "달성률 막대",
    "실적 막대",
    "bullet graph",
    "target bar",
  ],
  tags: ["차트", "목표", "달성률", "산장", "지표", "데이터 시각화"],
  demo: { mode: "inline", minHeight: 680 },
} as const satisfies PatternMeta;
