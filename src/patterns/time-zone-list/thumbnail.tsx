import { TimeZoneList } from "./component";

export default function TimeZoneListThumbnail() {
  return (
    <TimeZoneList
      title="팀 회의 시간"
      instant="2026-12-07T00:30:00Z"
      locations={[
        { city: "서울", zone: "Asia/Seoul" },
        { city: "런던", zone: "Europe/London" },
        { city: "뉴욕", zone: "America/New_York" },
      ]}
    />
  );
}
