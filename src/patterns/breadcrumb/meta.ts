import type { PatternMeta } from "@/lib/catalog/types";
export const breadcrumb = {
  slug: "breadcrumb",
  status: "ready",
  titleKo: "브레드크럼",
  titleEn: "Breadcrumb",
  categoryId: "navigation",
  summary: "자료실의 현재 위치를 확인하고 상위 컬렉션으로 이동합니다.",
  aliases: ["이동 경로", "빵 부스러기"],
  tags: ["계층", "상위 경로"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
