import "./uptime-history.css";

type UptimeProps = {
  service: string;
  month: string;
  downtime: Readonly<Record<number, number>>;
};

export function UptimeHistory({ service, month, downtime }: UptimeProps) {
  const [year, monthNumber] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const days = Array.from({ length: count }, (_, index) => index + 1);
  const incidents = days.filter((day) => downtime[day] > 0);
  const minutes = incidents.reduce((sum, day) => sum + downtime[day], 0);
  const uptime = 1 - minutes / (count * 24 * 60);
  return (
    <figure className="uptime-history">
      <figcaption>
        <span>{service} 가동률</span>
        <strong>
          {uptime.toLocaleString("ko-KR", {
            style: "percent",
            maximumFractionDigits: 2,
          })}
        </strong>
      </figcaption>
      <div className="uptime-days" aria-hidden="true">
        {days.map((day) => (
          <span key={day} data-interruption={downtime[day] > 0} />
        ))}
      </div>
      <div className="uptime-period">
        <time dateTime={month}>
          {year}년 {monthNumber}월
        </time>
        <span>{minutes > 0 ? "총 " + minutes + "분 중단" : "중단 없음"}</span>
      </div>
      {minutes > 0 && (
        <ul aria-label="서비스 중단 내역">
          {incidents.map((day) => (
            <li key={day}>
              {day}일 {downtime[day]}분
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
