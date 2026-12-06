import type { PatternMeta } from "@/lib/catalog/types";

export const toast = {
  slug: "toast",
  status: "ready",
  demo: { mode: "inline", minHeight: 384 },
  titleKo: "토스트",
  titleEn: "Toast",
  summary: "방금 끝난 작업의 결과를 짧은 알림으로 전합니다.",
  categoryId: "feedback",
  aliases: ["알림 메시지"],
  tags: ["알림", "결과"],
} as const satisfies PatternMeta;
