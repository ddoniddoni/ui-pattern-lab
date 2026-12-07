import type { PatternGuide } from "@/lib/catalog/guide-types";

export const timeZoneListGuide = {
  steps:
    "서울에서 12월 7일 오전 9시 30분에 열리는 회의를 기준으로 각 도시의 날짜와 시각을 표시합니다. 뉴욕과 샌프란시스코는 전날 저녁입니다.",
  use: [
    "여러 나라에서 함께 참석하는 회의 시각을 안내할 때",
    "서비스 점검 시작 시각을 지역별로 공지할 때",
  ],
  avoid:
    "여러 후보 시간 중에 하나를 선택해야 한다면 시간 선택기와 함께 사용하세요.",
  accessibility: [
    "도시명과 현지 날짜, 시각을 한 쌍의 정보로 묶습니다.",
    "날짜가 달라지는 경우에도 월과 일을 매 행에 표시합니다.",
  ],
  alternative: {
    slug: "time-picker",
    reason: "참가자가 원하는 시간을 정할 때 적합합니다.",
  },
  setup:
    "instant에 UTC 또는 오프셋을 포함한 ISO 시각을 넣으세요. locations의 city에는 고유한 도시 이름을, zone에는 Asia/Seoul과 같은 IANA 시간대 이름을 지정합니다.",
} satisfies PatternGuide;
