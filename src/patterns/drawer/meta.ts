import type { PatternMeta } from "@/lib/catalog/types";

export const drawer = {
  slug: "drawer",
  status: "ready",
  demo: { mode: "frame", minHeight: 384 },
  titleKo: "드로어",
  titleEn: "Drawer",
  summary: "화면 옆에서 패널을 열어 세부 작업을 이어갑니다.",
  categoryId: "overlay",
  aliases: ["서랍", "사이드 패널"],
  tags: ["패널", "보조 작업"],
} as const satisfies PatternMeta;
