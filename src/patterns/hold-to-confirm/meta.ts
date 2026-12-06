import type { PatternMeta } from "@/lib/catalog/types";

export const holdToConfirm = {
  slug: "hold-to-confirm",
  status: "ready",
  titleKo: "길게 눌러 확정",
  titleEn: "Hold to confirm",
  categoryId: "feedback",
  summary: "버튼을 길게 눌러 작업을 확정하고, 도중에 손을 떼서 취소합니다.",
  aliases: [
    "길게 누르기",
    "꾹 누르기",
    "롱 프레스",
    "long press",
    "press and hold",
  ],
  tags: ["버튼", "확인", "제스처"],
  demo: { mode: "inline", minHeight: 470 },
} as const satisfies PatternMeta;
