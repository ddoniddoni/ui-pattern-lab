// 1시간 상담. 선택이 칸 사이를 옮겨 가다 오후 4시와 4시 30분이 이어서 칠해진다.
const days = [
  { date: 14, weekday: "월" },
  { date: 15, weekday: "화" },
  { date: 16, weekday: "수" },
  { date: 17, weekday: "목" },
  { date: 18, weekday: "금" },
];
const slots = [
  { time: "1:00" },
  { time: "1:30", step: "a" },
  { time: "2:00" },
  { time: "2:30", closed: true },
  { time: "3:00", step: "b" },
  { time: "3:30", closed: true },
  { time: "4:00", step: "start" },
  { time: "4:30", step: "next" },
];

export default function TimeSlotPickerScene() {
  return (
    <div className="mini-slot">
      <b>
        상담 예약 <small>1시간</small>
      </b>
      <span className="mini-slot-days">
        {days.map((day) => (
          <i key={day.date} data-selected={day.date === 16 || undefined}>
            {day.weekday}
            <em>{day.date}</em>
          </i>
        ))}
      </span>
      <span className="mini-slot-grid">
        {slots.map((slot) => (
          <i
            key={slot.time}
            data-closed={slot.closed || undefined}
            data-step={slot.step}
          >
            {slot.closed ? "마감" : slot.time}
          </i>
        ))}
      </span>
      <small className="mini-slot-sum">
        <i>시작 시각을 골라 주세요</i>
        <i>오후 4시부터 5시까지</i>
      </small>
    </div>
  );
}
