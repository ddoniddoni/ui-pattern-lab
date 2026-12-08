import type { PatternMeta } from "@/lib/catalog/types";

export const phoneInput = {
  slug: "phone-input",
  status: "ready",
  titleKo: "휴대폰 번호 입력",
  titleEn: "Phone number input",
  categoryId: "input",
  summary:
    "숫자만 입력하면 하이픈을 자동으로 넣고, 중간을 고쳐도 커서 위치를 지킵니다.",
  aliases: [
    "전화번호 입력",
    "연락처 입력",
    "휴대전화",
    "하이픈 자동",
    "phone number",
    "tel input",
  ],
  tags: ["회원가입", "예약", "서식", "붙여넣기", "산장", "폼"],
  demo: { mode: "inline", minHeight: 580 },
} as const satisfies PatternMeta;
