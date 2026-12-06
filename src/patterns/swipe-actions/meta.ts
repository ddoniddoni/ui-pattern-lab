import type { PatternMeta } from "@/lib/catalog/types";

export const swipeActions = {
  slug: "swipe-actions",
  status: "ready",
  titleKo: "스와이프 액션",
  titleEn: "Swipe actions",
  categoryId: "data",
  summary: "알림을 살짝 밀어 보관 버튼을 열거나, 길게 밀어 바로 보관합니다.",
  aliases: ["밀어서 보관", "스와이프 메뉴", "목록 제스처", "swipe to archive"],
  tags: ["알림", "보관", "되돌리기", "목록", "드래그", "터치"],
  demo: { mode: "inline", minHeight: 444 },
} as const satisfies PatternMeta;
