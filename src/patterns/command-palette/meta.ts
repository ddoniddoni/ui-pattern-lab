import type { PatternMeta } from "@/lib/catalog/types";

export const commandPalette = {
  slug: "command-palette",
  status: "ready",
  titleKo: "명령 팔레트",
  titleEn: "Command palette",
  categoryId: "overlay",
  summary:
    "단축키로 창을 열고 일부 글자나 초성만 입력해 기능을 찾아 바로 실행합니다.",
  aliases: [
    "커맨드 팔레트",
    "명령 검색",
    "빠른 실행",
    "단축키 메뉴",
    "command palette",
    "command menu",
  ],
  tags: ["인쇄소", "키보드", "단축키", "검색", "초성"],
  demo: { mode: "inline", minHeight: 620 },
} as const satisfies PatternMeta;
