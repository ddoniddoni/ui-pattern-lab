import type { PatternMeta } from "@/lib/catalog/types";
export const combobox = {
  slug: "combobox",
  status: "ready",
  titleKo: "콤보박스",
  titleEn: "Combobox",
  categoryId: "input",
  summary: "공간 이름을 입력해 후보를 좁히고 하나를 고릅니다.",
  aliases: ["자동완성", "검색 선택"],
  tags: ["후보", "키보드"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
