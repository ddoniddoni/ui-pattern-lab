import { MetricCard } from "./component";

export default function MetricCardThumbnail() {
  return (
    <MetricCard
      label="월간 활성 사용자"
      value="24,860명"
      change={12.4}
      comparison="전월 대비"
      trend={[
        10080, 12240, 10440, 13320, 15480, 14400, 17280, 18720, 16200, 19800,
        22117, 24860,
      ]}
    />
  );
}
