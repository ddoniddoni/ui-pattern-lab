import type { PatternMeta } from "@/lib/catalog/types";

export const logViewer = {
  slug: "log-viewer",
  status: "ready",
  titleKo: "실시간 로그",
  titleEn: "Log viewer",
  categoryId: "operations",
  summary:
    "계속 쌓이는 기록을 따라 내려가다 멈추고, 수준과 검색어로 걸러 봅니다.",
  aliases: [
    "로그 뷰어",
    "실시간 로그",
    "작업 로그",
    "로그 스트림",
    "log viewer",
    "live log",
    "log tail",
  ],
  tags: ["운영", "모니터링", "검색", "필터", "복사", "인쇄소"],
  demo: { mode: "inline", minHeight: 680 },
} as const satisfies PatternMeta;
