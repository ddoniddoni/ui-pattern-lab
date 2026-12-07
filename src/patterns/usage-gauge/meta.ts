import type { PatternMeta } from "@/lib/catalog/types";

export const usageGauge = {
  slug: "usage-gauge",
  status: "ready",
  titleKo: "사용량 게이지",
  titleEn: "Usage gauge",
  categoryId: "operations",
  summary: "할당량 중 사용한 비율과 남은 용량을 표시합니다.",
  aliases: ["용량 표시", "리소스 게이지", "저장 공간"],
  tags: ["할당량", "스토리지", "사용률", "운영", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 300,
  },
} as const satisfies PatternMeta;
