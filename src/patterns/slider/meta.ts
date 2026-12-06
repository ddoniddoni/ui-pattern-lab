import type { PatternMeta } from "@/lib/catalog/types";

export const slider = {
  slug: "slider",
  status: "ready",
  titleKo: "슬라이더",
  titleEn: "Slider",
  categoryId: "input",
  summary: "손잡이를 움직여 책 제목의 글자 크기를 조절합니다.",
  aliases: ["범위 입력", "레인지", "range"],
  tags: ["인쇄소", "크기 조절", "글자 크기"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
