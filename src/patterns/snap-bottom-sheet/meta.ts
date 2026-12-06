import type { PatternMeta } from "@/lib/catalog/types";

export const snapBottomSheet = {
  slug: "snap-bottom-sheet",
  status: "ready",
  demo: { mode: "frame", minHeight: 560 },
  titleKo: "스냅 바텀 시트",
  titleEn: "Snap bottom sheet",
  summary: "하단 패널을 끌어올리거나 내려서 목록을 세 가지 높이로 봅니다.",
  categoryId: "overlay",
  aliases: ["하단 시트", "바텀시트", "bottom sheet", "스냅 포인트"],
  tags: ["패널", "드래그", "제스처"],
} as const satisfies PatternMeta;
