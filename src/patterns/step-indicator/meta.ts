import type { PatternMeta } from "@/lib/catalog/types";

export const stepIndicator = {
  slug: "step-indicator",
  status: "ready",
  titleKo: "단계 표시기",
  titleEn: "Step indicator",
  categoryId: "notices",
  summary: "전체 절차에서 완료한 단계와 현재 위치를 보여줍니다.",
  aliases: ["스테퍼", "진행 단계", "steps"],
  tags: ["절차", "심사", "진행 상황", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 300,
  },
} as const satisfies PatternMeta;
