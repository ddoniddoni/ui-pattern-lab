import "./ranked-list.css";

type RankedItem = { name: string; value: number };

export function RankedList({
  title,
  items,
  unit,
}: {
  title: string;
  items: readonly RankedItem[];
  unit: string;
}) {
  const ranked = [...items].sort((a, b) => b.value - a.value);
  const peak = ranked[0]?.value ?? 0;
  return (
    <div className="ranked-list">
      <p>{title}</p>
      <ol>
        {ranked.map(({ name, value }, index) => (
          <li key={name}>
            <span aria-hidden="true">{index + 1}</span>
            <div>{name}</div>
            <strong>
              {value.toLocaleString("ko-KR")}
              {unit}
            </strong>
            <div aria-hidden="true" className="ranked-track">
              <i
                style={{ width: peak > 0 ? (value / peak) * 100 + "%" : "0%" }}
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
