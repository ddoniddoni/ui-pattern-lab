import type { PatternMeta } from "@/lib/catalog/types";

export const numberStepper = {
  slug: "number-stepper",
  status: "ready",
  titleKo: "수량 조절기",
  titleEn: "Number stepper",
  categoryId: "input",
  summary:
    "인쇄 부수를 한 부씩 바꾸거나 직접 입력해 필요한 종이 수를 계산합니다.",
  aliases: ["숫자 스테퍼", "스핀 버튼", "수량 선택기", "spinbutton"],
  tags: ["인쇄소", "숫자 입력", "최솟값", "최댓값"],
  demo: { mode: "inline", minHeight: 384 },
} as const satisfies PatternMeta;
