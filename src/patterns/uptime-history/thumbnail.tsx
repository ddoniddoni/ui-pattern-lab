import { UptimeHistory } from "./component";

export default function UptimeHistoryThumbnail() {
  return (
    <UptimeHistory
      service="주문 API"
      month="2026-11"
      downtime={{ 9: 12, 23: 6 }}
    />
  );
}
