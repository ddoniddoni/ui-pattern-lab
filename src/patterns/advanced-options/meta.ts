import type { PatternMeta } from "@/lib/catalog/types";

export const advancedOptions = {
  slug: "advanced-options",
  status: "ready",
  titleKo: "고급 설정 펼침",
  titleEn: "Advanced options",
  categoryId: "disclosure",
  summary:
    "자주 바꾸지 않는 설정을 접어 두고, 접힌 줄에서도 기본값에서 바꾼 개수와 내용을 보여 줍니다.",
  aliases: [
    "고급 옵션",
    "추가 설정",
    "상세 설정",
    "세부 옵션",
    "점진적 공개",
    "advanced settings",
    "progressive disclosure",
    "more options",
  ],
  tags: ["인쇄소", "기본값", "가격", "폼", "키보드"],
  demo: { mode: "inline", minHeight: 760 },
} as const satisfies PatternMeta;
