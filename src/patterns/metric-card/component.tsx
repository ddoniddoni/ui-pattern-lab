import "./metric-card.css";

type MetricCardProps = {
  label: string;
  value: string;
  change: number;
  comparison: string;
  trend?: readonly number[];
};

export function MetricCard({
  label,
  value,
  change,
  comparison,
  trend = [],
}: MetricCardProps) {
  const peak = Math.max(0, ...trend);
  const direction = change > 0 ? "증가" : change < 0 ? "감소" : "변동 없음";
  return (
    <div className="metric-card">
      <p>{label}</p>
      <strong>{value}</strong>
      <div className="metric-comparison">
        <span>{comparison}</span>
        <b data-direction={direction}>
          {change !== 0 && Math.abs(change).toLocaleString("ko-KR") + "% "}
          {direction}
        </b>
      </div>
      {peak > 0 && (
        <div className="metric-history" aria-hidden="true">
          {trend.map((value, index) => (
            <span
              key={index}
              style={{ height: (Math.max(0, value) / peak) * 100 + "%" }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
