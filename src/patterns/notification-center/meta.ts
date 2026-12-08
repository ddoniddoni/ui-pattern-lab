import type { PatternMeta } from "@/lib/catalog/types";

export const notificationCenter = {
  slug: "notification-center",
  status: "ready",
  titleKo: "알림 센터",
  titleEn: "Notification center",
  categoryId: "notices",
  summary:
    "종 버튼 아래에 쌓인 알림을 날짜별로 모아 읽고, 모두 읽음으로 바꾸거나 지웁니다.",
  aliases: [
    "알림함",
    "알림 목록",
    "종 알림",
    "읽지 않은 알림",
    "notification center",
    "notification inbox",
  ],
  tags: ["인쇄소", "알림", "읽음 표시", "되돌리기", "배지"],
  demo: { mode: "inline", minHeight: 640 },
} as const satisfies PatternMeta;
