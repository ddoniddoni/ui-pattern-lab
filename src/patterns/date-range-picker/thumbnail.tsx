import { ChevronLeft, ChevronRight } from "lucide-react";

export default function DateRangePickerThumbnail() {
  return (
    <div className="mini-stay">
      <div className="mini-stay-cover" />
      <div className="mini-stay-month">
        <ChevronLeft />
        <strong>12월</strong>
        <ChevronRight />
      </div>
      <div className="mini-stay-week">
        {[8, 9, 10, 11, 12, 13, 14].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
    </div>
  );
}
