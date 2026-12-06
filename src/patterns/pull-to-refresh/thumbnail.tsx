import { RefreshCw, Coffee, CalendarCheck } from "lucide-react";

export default function PullToRefreshScene() {
  return (
    <div className="mini-refresh">
      <strong>12,480 P</strong>
      <div className="mini-refresh-feed">
        <RefreshCw />
        <span>
          <CalendarCheck />
          오늘의 출석<b>+50 P</b>
        </span>
        <span>
          <Coffee />
          카페 결제<b>-1,500 P</b>
        </span>
      </div>
    </div>
  );
}
