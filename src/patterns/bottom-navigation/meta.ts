import type { PatternMeta } from "@/lib/catalog/types";

export const bottomNavigation = {
  slug: "bottom-navigation",
  status: "ready",
  titleKo: "하단 탭 바",
  titleEn: "Bottom navigation",
  categoryId: "navigation",
  summary:
    "휴대폰 화면 아래에 주요 화면 네 개를 늘 두고, 화면마다 보던 위치를 기억하며 오갑니다.",
  aliases: [
    "탭 바",
    "하단 내비게이션",
    "하단 메뉴",
    "모바일 메뉴",
    "bottom navigation",
    "bottom nav",
    "tab bar",
  ],
  tags: ["인쇄소", "모바일", "내비게이션", "배지", "스크롤"],
  demo: { mode: "inline", minHeight: 640 },
} as const satisfies PatternMeta;
