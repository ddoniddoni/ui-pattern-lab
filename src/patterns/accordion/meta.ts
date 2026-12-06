import type { PatternMeta } from "@/lib/catalog/types";
export const accordion = {
  slug: "accordion",
  status: "ready",
  titleKo: "아코디언",
  titleEn: "Accordion",
  categoryId: "disclosure",
  summary: "질문 제목을 열어 필요한 답만 읽습니다.",
  aliases: ["접기", "펼침 목록"],
  tags: ["질문", "공개"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
