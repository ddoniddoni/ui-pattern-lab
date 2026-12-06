import type { PatternMeta } from "@/lib/catalog/types";

export const tabs = {
  slug: "tabs",
  status: "ready",
  demo: { mode: "inline", minHeight: 384 },
  titleKo: "탭",
  titleEn: "Tabs",
  summary: "같은 자리에서 주제별로 나눈 내용을 전환합니다.",
  categoryId: "disclosure",
  aliases: ["탭 패널"],
  tags: ["전환", "탐색"],
} as const satisfies PatternMeta;
