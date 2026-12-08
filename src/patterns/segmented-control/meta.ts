import type { PatternMeta } from "@/lib/catalog/types";

export const segmentedControl = {
  slug: "segmented-control",
  status: "ready",
  titleKo: "세그먼트 컨트롤",
  titleEn: "Segmented control",
  categoryId: "input",
  summary:
    "두세 가지 방식 중 하나를 한 줄에서 고르고 선택 표시가 미끄러지듯 따라갑니다.",
  aliases: [
    "세그먼트 버튼",
    "토글 버튼 묶음",
    "보기 전환",
    "단일 선택 버튼",
    "segmented button",
    "toggle button group",
  ],
  tags: ["인쇄소", "단일 선택", "가격", "아이콘", "폼"],
  demo: { mode: "inline", minHeight: 560 },
} as const satisfies PatternMeta;
