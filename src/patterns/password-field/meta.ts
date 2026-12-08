import type { PatternMeta } from "@/lib/catalog/types";

export const passwordField = {
  slug: "password-field",
  status: "ready",
  titleKo: "비밀번호 입력",
  titleEn: "Password field",
  categoryId: "input",
  summary: "비밀번호를 보거나 숨기고, Caps Lock과 한글 입력을 알려줍니다.",
  aliases: [
    "비밀번호 필드",
    "패스워드",
    "password",
    "비밀번호 보기",
    "비밀번호 확인",
  ],
  tags: ["회원가입", "로그인", "계정", "보안", "산장", "폼"],
  demo: { mode: "inline", minHeight: 560 },
} as const satisfies PatternMeta;
