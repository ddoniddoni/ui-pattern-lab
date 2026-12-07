import { UptimeHistory } from "./component";

export default function UptimeHistoryDemo() {
  return (
    <div className="demo-surface static-preview">
      <UptimeHistory
        service="주문 API"
        month="2026-11"
        downtime={{ 9: 12, 23: 6 }}
      />
    </div>
  );
}
