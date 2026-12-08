import type { PatternMeta } from "@/lib/catalog/types";

export const readMore = {
  slug: "read-more",
  status: "ready",
  titleKo: "더 보기 글",
  titleEn: "Read more",
  categoryId: "disclosure",
  summary:
    "긴 글을 몇 줄만 보여 주고, 실제로 넘칠 때만 더 보기 버튼으로 끝까지 펼칩니다.",
  aliases: [
    "더 보기",
    "펼쳐 읽기",
    "말줄임",
    "글 접기",
    "줄 수 제한",
    "read more",
    "show more",
    "line clamp",
    "truncate",
  ],
  tags: ["후기", "글", "펼침", "산장"],
  demo: { mode: "inline", minHeight: 760 },
} as const satisfies PatternMeta;
