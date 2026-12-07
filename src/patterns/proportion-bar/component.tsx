import "./proportion-bar.css";

type Portion = { label: string; value: number };

export function ProportionBar({
  title,
  items,
}: {
  title: string;
  items: readonly Portion[];
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (total <= 0) return <p>{title} 집계 내역이 없습니다.</p>;
  return (
    <figure className="proportion-bar">
      <figcaption>{title}</figcaption>
      <div className="proportion-track" aria-hidden="true">
        {items.map(({ label, value }) => (
          <span key={label} style={{ flexGrow: value / total }} />
        ))}
      </div>
      <ul>
        {items.map(({ label, value }) => (
          <li key={label}>
            <span>{label}</span>
            <strong>
              {(value / total).toLocaleString("ko-KR", {
                style: "percent",
                maximumFractionDigits: 1,
              })}
            </strong>
          </li>
        ))}
      </ul>
    </figure>
  );
}
