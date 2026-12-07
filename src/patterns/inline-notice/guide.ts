import type { PatternGuide } from "@/lib/catalog/guide-types";

export const inlineNoticeGuide = {
  steps:
    "안내할 내용의 핵심을 제목에 적고 기간과 영향을 받는 기능을 본문에 씁니다. 주의가 필요한 내용에는 삼각형 아이콘을 사용합니다.",
  use: [
    "작업 전에 알아야 할 제한을 설명할 때",
    "점검 시간이나 파일 보관 기한을 공지할 때",
  ],
  avoid: "사용자가 방금 실행한 동작의 일시적인 결과는 토스트로 알려 주세요.",
  accessibility: [
    "본문 흐름 안에 role이 note인 영역을 두어 읽을 때 참고할 수 있게 합니다.",
    "주의 사항은 아이콘과 문장으로 함께 설명합니다.",
  ],
  alternative: {
    slug: "toast",
    reason: "잠시 표시해도 충분한 작업 결과를 안내할 때 사용합니다.",
  },
  setup:
    "lucide-react를 사용합니다. title에 제목을, children에 안내 본문을 넣으세요. tone을 warning으로 바꾸면 주의 문구로 표시합니다.",
} satisfies PatternGuide;
