import type { PatternMeta } from "@/lib/catalog/types";

export const amountInput = {
  slug: "amount-input",
  status: "ready",
  titleKo: "금액 입력",
  titleEn: "Amount input",
  categoryId: "input",
  summary:
    "숫자 사이를 고쳐도 커서를 유지하고, 입력한 금액을 한글로 보여줍니다.",
  aliases: ["원화 입력", "송금", "통화 입력", "currency input", "금액 필드"],
  tags: ["숫자", "천 단위", "쉼표", "붙여넣기", "잔액"],
  demo: { mode: "inline", minHeight: 400 },
} as const satisfies PatternMeta;
