import type { PatternMeta } from "@/lib/catalog/types";

export const progressBar = {
  slug: "progress-bar",
  status: "ready",
  titleKo: "진행 막대",
  titleEn: "Progress bar",
  categoryId: "feedback",
  summary: "인쇄 진행률을 확인하고 멈춘 지점부터 작업을 이어갑니다.",
  aliases: ["프로그레스 바", "진행 표시줄", "진행률"],
  tags: ["인쇄소", "일시정지", "재개", "완료"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
