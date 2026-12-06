import type { PatternMeta } from "@/lib/catalog/types";
export const tooltip = {
  slug: "tooltip",
  status: "ready",
  titleKo: "툴팁",
  titleEn: "Tooltip",
  categoryId: "overlay",
  summary: "버튼 위에 포인터나 키보드 포커스를 두면 짧은 설명이 나타납니다.",
  aliases: ["도움말", "말풍선"],
  tags: ["호버", "포커스"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
