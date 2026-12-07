import type { PatternMeta } from "@/lib/catalog/types";

export const descriptionList = {
  slug: "description-list",
  status: "ready",
  titleKo: "상세 정보 목록",
  titleEn: "Description list",
  categoryId: "records",
  summary: "이름과 값을 짝지어 한 건의 세부 정보를 정리합니다.",
  aliases: ["설명 목록", "키 값 목록", "정의 목록"],
  tags: ["계약", "속성", "상세 정보", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 370,
  },
} as const satisfies PatternMeta;
