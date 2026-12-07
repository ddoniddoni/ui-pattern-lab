import type { PatternMeta } from "@/lib/catalog/types";

export const invoiceSummary = {
  slug: "invoice-summary",
  status: "ready",
  titleKo: "청구 명세서",
  titleEn: "Invoice summary",
  categoryId: "records",
  summary: "항목별 금액과 할인, 최종 청구액을 구분해 표시합니다.",
  aliases: ["청구서", "결제 명세", "영수증"],
  tags: ["정산", "합계", "요금", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 380,
  },
} as const satisfies PatternMeta;
