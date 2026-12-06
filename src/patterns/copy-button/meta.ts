import type { PatternMeta } from "@/lib/catalog/types";
export const copyButton = {
  slug: "copy-button",
  status: "ready",
  titleKo: "복사 버튼",
  titleEn: "Copy button",
  categoryId: "feedback",
  summary: "자료 번호를 복사하고 클립보드 접근 결과를 확인합니다.",
  aliases: ["클립보드", "원문 복사"],
  tags: ["성공", "실패"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
