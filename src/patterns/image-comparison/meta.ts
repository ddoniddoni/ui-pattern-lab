import type { PatternMeta } from "@/lib/catalog/types";

export const imageComparison = {
  slug: "image-comparison",
  status: "ready",
  titleKo: "이미지 비교 슬라이더",
  titleEn: "Image comparison slider",
  categoryId: "data",
  summary: "경계선을 움직여 같은 산장의 여름과 겨울을 겹쳐 봅니다.",
  aliases: [
    "사진 비교",
    "전후 비교",
    "비포 애프터",
    "before after",
    "이미지 비교기",
  ],
  tags: ["산장", "계절", "사진", "드래그", "여름", "겨울"],
  demo: { mode: "inline", minHeight: 448 },
} as const satisfies PatternMeta;
