import type { PatternMeta } from "@/lib/catalog/types";
export const loadingButton = {
  slug: "loading-button",
  status: "ready",
  titleKo: "로딩 버튼",
  titleEn: "Loading button",
  categoryId: "feedback",
  summary: "저장 요청이 진행되는 동안 중복 실행을 막고 결과를 알립니다.",
  aliases: ["진행 버튼", "비동기 버튼"],
  tags: ["대기", "다시 시도"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
