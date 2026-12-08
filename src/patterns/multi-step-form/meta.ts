import type { PatternMeta } from "@/lib/catalog/types";

export const multiStepForm = {
  slug: "multi-step-form",
  status: "ready",
  titleKo: "단계별 입력 폼",
  titleEn: "Multi-step form",
  categoryId: "input",
  summary:
    "긴 입력을 몇 단계로 나눠 단계마다 검증하고, 이전으로 돌아가도 적은 값을 지킵니다.",
  aliases: [
    "다단계 폼",
    "스텝 폼",
    "마법사 폼",
    "위저드",
    "단계별 신청",
    "multi-step form",
    "wizard",
    "stepper form",
  ],
  tags: ["산장", "예약", "검증", "확인 단계", "키보드", "폼"],
  demo: { mode: "inline", minHeight: 800 },
} as const satisfies PatternMeta;
