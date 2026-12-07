import "./description-list.css";

type Detail = { label: string; value: string };

export function DescriptionList({
  title,
  items,
}: {
  title: string;
  items: readonly Detail[];
}) {
  return (
    <div className="description-list">
      <p>{title}</p>
      <dl>
        {items.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
