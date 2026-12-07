import "./daily-agenda.css";

type AgendaEntry = {
  id: string;
  start: string;
  title: string;
  minutes: number;
};

export function DailyAgenda({
  title,
  entries,
}: {
  title: string;
  entries: readonly AgendaEntry[];
}) {
  const ordered = [...entries].sort((a, b) => a.start.localeCompare(b.start));
  return (
    <div className="daily-agenda">
      <p>{title}</p>
      <ol>
        {ordered.map((entry) => (
          <li key={entry.id}>
            <time dateTime={entry.start}>{entry.start}</time>
            <strong>{entry.title}</strong>
            <span>{entry.minutes}분</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
