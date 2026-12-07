import { ActivityTimeline } from "./component";

export default function ActivityTimelineDemo() {
  return (
    <div className="demo-surface static-preview">
      <ActivityTimeline
        title="12월 7일 변경 이력"
        entries={[
          {
            dateTime: "2026-12-07T14:20:00+09:00",
            time: "14:20",
            text: "최종 승인",
            author: "박서준",
          },
          {
            dateTime: "2026-12-07T11:08:00+09:00",
            time: "11:08",
            text: "검토 의견 반영",
            author: "김지민",
          },
          {
            dateTime: "2026-12-07T09:30:00+09:00",
            time: "09:30",
            text: "초안 등록",
            author: "김지민",
          },
        ]}
      />
    </div>
  );
}
