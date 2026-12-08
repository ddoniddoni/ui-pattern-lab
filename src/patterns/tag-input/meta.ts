import type { PatternMeta } from "@/lib/catalog/types";

export const tagInput = {
  slug: "tag-input",
  status: "ready",
  titleKo: "태그 입력",
  titleEn: "Tag input",
  categoryId: "input",
  summary:
    "여러 키워드를 칩으로 넣고 빼며 중복과 개수 제한을 입력란 아래 한 줄로 알려줍니다.",
  aliases: [
    "태그",
    "키워드 입력",
    "칩 입력",
    "해시태그",
    "tag input",
    "chips input",
    "token field",
  ],
  tags: ["후기", "키워드", "칩", "붙여넣기", "산장", "폼"],
  demo: { mode: "inline", minHeight: 720 },
} as const satisfies PatternMeta;
