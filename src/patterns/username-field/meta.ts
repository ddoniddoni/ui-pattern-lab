import type { PatternMeta } from "@/lib/catalog/types";

export const usernameField = {
  slug: "username-field",
  status: "ready",
  titleKo: "아이디 입력",
  titleEn: "Username field",
  categoryId: "input",
  summary: "아이디 조건과 사용 가능 여부를 입력하는 동안 알려줍니다.",
  aliases: [
    "아이디 필드",
    "사용자 이름",
    "username",
    "로그인 아이디",
    "ID 입력",
  ],
  tags: ["회원가입", "중복 확인", "로그인", "계정", "산장", "폼"],
  demo: { mode: "inline", minHeight: 440 },
} as const satisfies PatternMeta;
