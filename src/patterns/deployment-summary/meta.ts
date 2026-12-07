import type { PatternMeta } from "@/lib/catalog/types";

export const deploymentSummary = {
  slug: "deployment-summary",
  status: "ready",
  titleKo: "배포 요약",
  titleEn: "Deployment summary",
  categoryId: "operations",
  summary: "배포 버전과 대상 환경, 변경 내역의 출처를 표시합니다.",
  aliases: ["릴리스 정보", "배포 카드", "release"],
  tags: ["커밋", "브랜치", "버전", "운영", "정적", "static"],
  demo: {
    mode: "static",
    minHeight: 330,
  },
} as const satisfies PatternMeta;
