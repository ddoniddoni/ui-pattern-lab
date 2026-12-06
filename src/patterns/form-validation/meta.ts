import type { PatternMeta } from "@/lib/catalog/types";
export const formValidation = {
  slug: "form-validation",
  status: "ready",
  titleKo: "폼 검증",
  titleEn: "Form validation",
  categoryId: "input",
  summary: "신청 내용을 검사하고 수정할 첫 입력으로 이동합니다.",
  aliases: ["유효성 검사", "폼 밸리데이션"],
  tags: ["제출", "오류"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
