import type { PatternMeta } from "@/lib/catalog/types";

export const switchPattern = {
  slug: "switch",
  status: "ready",
  titleKo: "스위치",
  titleEn: "Switch",
  categoryId: "input",
  summary: "인쇄 미리보기에서 재단선을 켜거나 끄면 바로 반영됩니다.",
  aliases: ["토글", "토글 스위치", "켜기 끄기"],
  tags: ["인쇄소", "설정", "재단선"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
