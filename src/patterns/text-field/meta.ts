import type { PatternMeta } from "@/lib/catalog/types";
export const textField = {
  slug: "text-field",
  status: "ready",
  titleKo: "텍스트 입력",
  titleEn: "Text field",
  categoryId: "input",
  summary: "노트 제목을 입력하고 길이와 필수 조건을 확인합니다.",
  aliases: ["텍스트 필드", "입력란"],
  tags: ["오류", "라벨"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
