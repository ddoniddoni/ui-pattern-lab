import "./usage-gauge.css";

type UsageGaugeProps = {
  label: string;
  used: number;
  limit: number;
  unit: string;
};

const amount = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });

export function UsageGauge({ label, used, limit, unit }: UsageGaugeProps) {
  if (limit <= 0 || used < 0)
    return <p>{label} 사용량을 확인할 수 없습니다.</p>;
  const ratio = used / limit;
  const percent = ratio.toLocaleString("ko-KR", {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const remaining = limit - used;
  const angle = Math.min(1, ratio) * 360;
  return (
    <div className="usage-gauge" data-over={remaining < 0}>
      <div className="usage-ring">
        <span
          aria-hidden="true"
          style={{
            backgroundImage: `conic-gradient(currentColor ${angle}deg, var(--usage-track) 0)`,
          }}
        />
        <strong>{percent}</strong>
      </div>
      <div>
        <p>{label}</p>
        <strong>
          {amount.format(used)} / {amount.format(limit)} {unit}
        </strong>
        <p>
          {remaining < 0 ? "초과" : "남음"} {amount.format(Math.abs(remaining))}{" "}
          {unit}
        </p>
      </div>
    </div>
  );
}
