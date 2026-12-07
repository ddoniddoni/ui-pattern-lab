import type { PatternMeta } from "@/lib/catalog/types";

export const statusBadge = {
  slug: "status-badge",
  status: "ready",
  titleKo: "상태 배지",
  titleEn: "Status badge",
  categoryId: "notices",
  summary: "항목의 처리 상태를 아이콘과 짧은 문구로 구분합니다.",
  aliases: ["상태 라벨", "뱃지", "상태 표시"],
  tags: ["완료", "검토", "대기", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 300,
  },
} as const satisfies PatternMeta;
