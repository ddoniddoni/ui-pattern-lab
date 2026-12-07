import "./meeting-card.css";

import { Clock3, MapPin } from "lucide-react";

const weekdayFormat = new Intl.DateTimeFormat("ko-KR", {
  weekday: "long",
  timeZone: "UTC",
});

type MeetingCardProps = {
  title: string;
  date: string;
  start: string;
  end: string;
  location: string;
};

export function MeetingCard({
  title,
  date,
  start,
  end,
  location,
}: MeetingCardProps) {
  const [, month, day] = date.split("-");
  const weekday = weekdayFormat.format(new Date(date));
  return (
    <div className="meeting-card">
      <time dateTime={date} className="meeting-date">
        <span>{Number(month)}월</span>
        <strong>{Number(day)}일</strong>
        <span>{weekday}</span>
      </time>
      <div className="meeting-info">
        <strong>{title}</strong>
        <p>
          <Clock3 aria-hidden="true" size="1.07em" />
          <span>
            <time dateTime={start}>{start}</time> ~{" "}
            <time dateTime={end}>{end}</time>
          </span>
        </p>
        <p>
          <MapPin aria-hidden="true" size="1.07em" />
          {location}
        </p>
      </div>
    </div>
  );
}
