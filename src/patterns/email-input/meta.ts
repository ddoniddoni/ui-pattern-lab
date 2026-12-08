import type { PatternMeta } from "@/lib/catalog/types";

export const emailInput = {
  slug: "email-input",
  status: "ready",
  titleKo: "이메일 입력",
  titleEn: "Email input",
  categoryId: "input",
  summary:
    "@ 뒤에 자주 쓰는 도메인을 제안하고 흔한 도메인 오타를 제출 전에 알려줍니다.",
  aliases: [
    "메일 주소",
    "이메일 필드",
    "도메인 자동 완성",
    "오타 교정",
    "email field",
    "email autocomplete",
  ],
  tags: ["회원가입", "자동 완성", "오타", "예약", "산장", "폼"],
  demo: { mode: "inline", minHeight: 580 },
} as const satisfies PatternMeta;
