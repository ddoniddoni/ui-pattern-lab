import type { PatternMeta } from "@/lib/catalog/types";

export const imageCropper = {
  slug: "image-cropper",
  status: "ready",
  titleKo: "사진 자르기",
  titleEn: "Image cropper",
  categoryId: "input",
  summary:
    "고정된 틀 안에서 사진을 끌고 확대해 보여 줄 부분을 맞추고 결과를 바로 미리 봅니다.",
  aliases: [
    "이미지 자르기",
    "사진 크롭",
    "프로필 사진 편집",
    "이미지 크롭",
    "image cropper",
    "crop",
    "avatar editor",
  ],
  tags: ["인쇄소", "명함", "사진", "드래그", "확대", "프로필"],
  demo: { mode: "inline", minHeight: 680 },
} as const satisfies PatternMeta;
