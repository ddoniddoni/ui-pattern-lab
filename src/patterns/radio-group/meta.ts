import type { PatternMeta } from "@/lib/catalog/types";

export const radioGroup = {
  slug: "radio-group",
  status: "ready",
  titleKo: "라디오 그룹",
  titleEn: "Radio group",
  categoryId: "input",
  summary: "제본 방식을 한 가지 고르고 책등 모양과 쓰임을 비교합니다.",
  aliases: ["라디오 버튼", "단일 선택 그룹"],
  tags: ["인쇄소", "단일 선택", "제본"],
  demo: { mode: "inline", minHeight: 408 },
} as const satisfies PatternMeta;
