import type { PatternMeta } from "@/lib/catalog/types";

export const popover = {
  slug: "popover",
  status: "ready",
  demo: { mode: "inline", minHeight: 384 },
  titleKo: "팝오버",
  titleEn: "Popover",
  summary: "누른 요소 가까이에 작은 선택 창을 띄웁니다.",
  categoryId: "overlay",
  aliases: ["팝 오버"],
  tags: ["선택", "보조 정보"],
} as const satisfies PatternMeta;
