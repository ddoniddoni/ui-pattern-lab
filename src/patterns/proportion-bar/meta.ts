import type { PatternMeta } from "@/lib/catalog/types";

export const proportionBar = {
  slug: "proportion-bar",
  status: "ready",
  titleKo: "비율 막대",
  titleEn: "Proportion bar",
  categoryId: "metrics",
  summary: "전체에서 항목별로 차지하는 비중을 한 줄로 비교합니다.",
  aliases: ["누적 막대", "구성 비율", "stacked bar"],
  tags: ["분포", "비중", "유입 경로", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 360,
  },
} as const satisfies PatternMeta;
