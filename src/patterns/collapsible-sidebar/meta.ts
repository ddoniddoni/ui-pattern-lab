import type { PatternMeta } from "@/lib/catalog/types";

export const collapsibleSidebar = {
  slug: "collapsible-sidebar",
  status: "ready",
  titleKo: "접히는 사이드바",
  titleEn: "Collapsible sidebar",
  categoryId: "navigation",
  summary:
    "넓은 화면에서는 왼쪽 메뉴를 펼쳐 두고, 본문 공간이 필요하면 아이콘 줄로 접으며 좁은 화면에서는 서랍으로 엽니다.",
  aliases: [
    "사이드바",
    "사이드 내비게이션",
    "왼쪽 메뉴",
    "아이콘 레일",
    "접는 메뉴",
    "sidebar",
    "side navigation",
    "nav rail",
  ],
  tags: ["인쇄소", "내비게이션", "단축키", "툴팁", "반응형"],
  demo: { mode: "inline", minHeight: 640 },
} as const satisfies PatternMeta;
