import type { PatternMeta } from "@/lib/catalog/types";

export const signaturePad = {
  slug: "signature-pad",
  status: "ready",
  titleKo: "서명 입력",
  titleEn: "Signature pad",
  categoryId: "input",
  summary:
    "손가락이나 펜으로 서명하고, 그리기 어려우면 이름을 입력해 서명체로 대신합니다.",
  aliases: [
    "전자 서명",
    "손글씨 서명",
    "사인 패드",
    "서명란",
    "signature",
    "e-signature",
  ],
  tags: ["산장", "체크인", "캔버스", "그리기", "동의", "폼"],
  demo: { mode: "inline", minHeight: 760 },
} as const satisfies PatternMeta;
