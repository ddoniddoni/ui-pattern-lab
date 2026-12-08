import type { PatternMeta } from "@/lib/catalog/types";

export const lightbox = {
  slug: "lightbox",
  status: "ready",
  titleKo: "라이트박스",
  titleEn: "Lightbox",
  categoryId: "overlay",
  summary:
    "작은 사진을 눌러 화면 가득 크게 보고 방향키나 손가락으로 넘겨 봅니다.",
  aliases: [
    "사진 크게 보기",
    "사진 뷰어",
    "이미지 뷰어",
    "갤러리",
    "lightbox",
    "image viewer",
    "photo viewer",
  ],
  tags: ["산장", "사진", "사진첩", "스와이프", "대화상자", "포커스"],
  demo: { mode: "frame", minHeight: 560 },
} as const satisfies PatternMeta;
