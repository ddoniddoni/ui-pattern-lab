import type { PatternMeta } from "@/lib/catalog/types";

export const otpInput = {
  slug: "otp-input",
  status: "ready",
  titleKo: "인증번호 입력",
  titleEn: "One-time code input",
  categoryId: "input",
  summary:
    "문자로 받은 인증번호를 붙여넣거나 자동으로 채우고 남은 시간을 알려줍니다.",
  aliases: [
    "OTP",
    "인증 코드",
    "본인 인증",
    "휴대폰 인증",
    "verification code",
    "one-time code",
  ],
  tags: ["회원가입", "로그인", "보안", "타이머", "산장", "폼"],
  demo: { mode: "inline", minHeight: 600 },
} as const satisfies PatternMeta;
