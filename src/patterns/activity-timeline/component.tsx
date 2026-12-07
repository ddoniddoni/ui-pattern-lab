import "./activity-timeline.css";

type Activity = {
  dateTime: string;
  time: string;
  text: string;
  author: string;
};

export function ActivityTimeline({
  title,
  entries,
}: {
  title: string;
  entries: readonly Activity[];
}) {
  return (
    <div className="activity-timeline">
      <p>{title}</p>
      <ol>
        {entries.map(({ dateTime, time, text, author }) => (
          <li key={dateTime + text}>
            <time dateTime={dateTime}>{time}</time>
            <div>
              <strong>{text}</strong>
              <span>{author}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
