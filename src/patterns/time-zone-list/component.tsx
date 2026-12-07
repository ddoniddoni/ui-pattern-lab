import "./time-zone-list.css";

type City = { city: string; zone: string };

export function TimeZoneList({
  title,
  instant,
  locations,
}: {
  title: string;
  instant: string;
  locations: readonly City[];
}) {
  const date = new Date(instant);
  return (
    <div className="time-zone-list">
      <p>{title}</p>
      <dl>
        {locations.map(({ city, zone }) => (
          <div key={city}>
            <dt>{city}</dt>
            <dd>
              <time dateTime={instant}>
                <span>
                  {date.toLocaleDateString("ko-KR", {
                    timeZone: zone,
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <strong>
                  {date.toLocaleTimeString("ko-KR", {
                    timeZone: zone,
                    hour: "2-digit",
                    minute: "2-digit",
                    hourCycle: "h23",
                  })}
                </strong>
              </time>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
