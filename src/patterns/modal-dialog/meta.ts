import type { PatternMeta } from "@/lib/catalog/types";

export const modalDialog = {
  slug: "modal-dialog",
  status: "ready",
  titleKo: "모달 다이얼로그",
  titleEn: "Modal dialog",
  summary: "다른 작업을 잠시 멈추고 하나의 결정에 집중합니다.",
  categoryId: "overlay",
  aliases: ["모달", "대화상자"],
  tags: ["확인", "포커스"],
  demo: {
    mode: "frame",
    minHeight: 384,
  },
} as const satisfies PatternMeta;
