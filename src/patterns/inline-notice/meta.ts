import type { PatternMeta } from "@/lib/catalog/types";

export const inlineNotice = {
  slug: "inline-notice",
  status: "ready",
  titleKo: "안내 배너",
  titleEn: "Inline notice",
  categoryId: "notices",
  summary: "내용을 읽는 자리에 일정이나 주의 사항을 표시합니다.",
  aliases: ["인라인 알림", "공지 배너", "콜아웃"],
  tags: ["안내", "점검", "공고", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 300,
  },
} as const satisfies PatternMeta;
