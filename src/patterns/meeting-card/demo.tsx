import { MeetingCard } from "./component";

export default function MeetingCardDemo() {
  return (
    <div className="demo-surface static-preview">
      <MeetingCard
        title="분기별 운영 회의"
        date="2026-12-10"
        start="14:00"
        end="15:30"
        location="본관 4층 세미나실"
      />
    </div>
  );
}
