import type { PatternMeta } from "@/lib/catalog/types";

export const mentionInput = {
  slug: "mention-input",
  status: "ready",
  titleKo: "멘션 입력",
  titleEn: "Mention input",
  categoryId: "input",
  summary:
    "글을 쓰다가 @를 치면 이름이나 초성으로 사람을 찾아 바로 불러 넣습니다.",
  aliases: [
    "골뱅이 입력",
    "사람 태그",
    "담당자 지정",
    "멘션",
    "mention",
    "@mention",
  ],
  tags: ["인쇄소", "메모", "협업", "초성", "키보드", "폼"],
  demo: { mode: "inline", minHeight: 760 },
} as const satisfies PatternMeta;
