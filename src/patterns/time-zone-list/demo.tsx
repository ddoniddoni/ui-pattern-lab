import { TimeZoneList } from "./component";

export default function TimeZoneListDemo() {
  return (
    <div className="demo-surface static-preview">
      <TimeZoneList
        title="팀 회의 시간"
        instant="2026-12-07T00:30:00Z"
        locations={[
          { city: "서울", zone: "Asia/Seoul" },
          { city: "런던", zone: "Europe/London" },
          { city: "뉴욕", zone: "America/New_York" },
          { city: "샌프란시스코", zone: "America/Los_Angeles" },
        ]}
      />
    </div>
  );
}
