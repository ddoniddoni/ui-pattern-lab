"use client";

import { ArrowRight, Moon, Trees } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { DateRangePicker, type DateRange } from "./component";
import { asDate, localDay } from "./calendar";

function shortDate(day: number) {
  const date = asDate(day);
  return [date.getUTCMonth() + 1, date.getUTCDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join(".");
}

function Lodge({
  range,
  preview,
}: {
  range: DateRange | null;
  preview: boolean;
}) {
  const nights = range ? range.end - range.start : 0;
  const dusk = preview ? Math.min(nights / 6, 1) : 0;
  return (
    <div className="stay-view" style={{ "--dusk": dusk } as CSSProperties}>
      <div className="stay-caption">
        <h2>
          <Trees size={19} aria-hidden />
          물안개 산장
        </h2>
        <div className="stay-dates">
          {range ? shortDate(range.start) : "입실일"}
          <ArrowRight size={21} aria-hidden />
          {range && nights ? shortDate(range.end) : "퇴실일"}
          {nights > 0 && (
            <span>
              <Moon size={14} aria-hidden />
              {preview && "예상 "}
              {nights}박
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DateRangePickerDemo() {
  const [today] = useState(localDay);
  const [stay, setStay] = useState<DateRange | null>(() => {
    const weekday = asDate(today).getUTCDay();
    const start = today + (weekday <= 2 ? 1 : 8 - weekday);
    return { start, end: start + 3 };
  });
  const closures = Array.from(
    { length: 13 },
    (_, month) => today + 10 + month * 29,
  );
  return (
    <section className="demo-surface stay-scene">
      <div className="stay-card">
        <DateRangePicker
          today={today}
          min={today}
          max={today + 365}
          unavailable={closures}
          value={stay}
          onChange={setStay}
          renderSummary={(range, preview) => (
            <Lodge range={range} preview={preview} />
          )}
        />
      </div>
    </section>
  );
}
