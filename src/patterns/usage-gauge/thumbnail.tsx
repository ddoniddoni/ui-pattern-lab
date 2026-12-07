import { UsageGauge } from "./component";

export default function UsageGaugeThumbnail() {
  return <UsageGauge label="저장 공간" used={76.8} limit={120} unit="GB" />;
}
