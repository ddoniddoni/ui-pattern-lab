import type { PatternMeta } from "@/lib/catalog/types";
export const fileUpload = {
  slug: "file-upload",
  status: "ready",
  titleKo: "파일 선택",
  titleEn: "File upload",
  categoryId: "input",
  summary: "표지 이미지의 형식과 크기를 확인해 한 장을 선택합니다.",
  aliases: ["파일 업로드", "드롭존"],
  tags: ["이미지", "드래그"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
