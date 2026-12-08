import type { PatternMeta } from "@/lib/catalog/types";

export const colorPicker = {
  slug: "color-picker",
  status: "ready",
  titleKo: "색 선택기",
  titleEn: "Color picker",
  categoryId: "input",
  summary:
    "색 영역과 색상 막대, HEX 입력, 견본으로 색을 고르고 그 위 글자의 대비가 낮으면 바로 알려 줍니다.",
  aliases: [
    "컬러 피커",
    "색상 선택",
    "색 고르기",
    "HEX 입력",
    "color picker",
    "color input",
  ],
  tags: ["색", "대비", "슬라이더", "견본", "인쇄소", "폼"],
  demo: { mode: "inline", minHeight: 1080 },
} as const satisfies PatternMeta;
