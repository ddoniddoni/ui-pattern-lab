import { DailyAgenda } from "./component";

export default function DailyAgendaThumbnail() {
  return (
    <DailyAgenda
      title="12월 10일 목요일"
      entries={[
        { id: "brief", start: "09:30", title: "프로젝트 브리핑", minutes: 30 },
        { id: "review", start: "11:00", title: "설계 검토", minutes: 45 },
        { id: "ops", start: "14:00", title: "분기별 운영 회의", minutes: 90 },
      ]}
    />
  );
}
