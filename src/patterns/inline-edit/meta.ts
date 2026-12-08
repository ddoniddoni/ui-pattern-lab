import type { PatternMeta } from "@/lib/catalog/types";

export const inlineEdit = {
  slug: "inline-edit",
  status: "ready",
  titleKo: "인라인 편집",
  titleEn: "Inline edit",
  categoryId: "input",
  summary:
    "보기 화면에서 이름을 그 자리에서 고치고 Enter로 저장하거나 Esc로 취소합니다.",
  aliases: [
    "제자리 편집",
    "이름 바꾸기",
    "바로 편집",
    "클릭해서 편집",
    "inline edit",
    "edit in place",
    "click to edit",
  ],
  tags: ["인쇄소", "이름 변경", "저장", "키보드", "폼"],
  demo: { mode: "inline", minHeight: 740 },
} as const satisfies PatternMeta;
