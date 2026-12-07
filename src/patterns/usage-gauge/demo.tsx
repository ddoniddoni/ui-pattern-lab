import { UsageGauge } from "./component";

export default function UsageGaugeDemo() {
  return (
    <div className="demo-surface static-preview">
      <UsageGauge label="저장 공간" used={76.8} limit={120} unit="GB" />
    </div>
  );
}
