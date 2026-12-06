import type { PatternMeta } from "@/lib/catalog/types";

export const skeleton = {
  slug: "skeleton",
  status: "ready",
  demo: { mode: "inline", minHeight: 384 },
  titleKo: "스켈레톤",
  titleEn: "Skeleton",
  summary: "내용이 도착할 자리를 먼저 그려 기다림을 안내합니다.",
  categoryId: "feedback",
  aliases: ["뼈대", "로딩 자리표시자"],
  tags: ["로딩", "대기"],
} as const satisfies PatternMeta;
