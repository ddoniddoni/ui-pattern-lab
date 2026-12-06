"use client";

import {
  MoonStar,
  Pause,
  Play,
  Sun,
  Sunrise,
  Sunset,
  Trees,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { TimePicker } from "./component";
import "./time-picker.css";

const presets = [
  { label: "아침", minutes: 7 * 60, icon: <Sunrise aria-hidden /> },
  { label: "낮", minutes: 12 * 60, icon: <Sun aria-hidden /> },
  { label: "노을", minutes: 18 * 60 + 30, icon: <Sunset aria-hidden /> },
  { label: "밤", minutes: 22 * 60, icon: <MoonStar aria-hidden /> },
];

function Lake({ minutes }: { minutes: number }) {
  // 이 풍경에서는 해가 05:30에 떠서 19:30에 진다.
  const sinceDawn = (minutes / 60 + 24 - 5.5) % 24;
  const moon = sinceDawn >= 14;
  const progress = moon ? (sinceDawn - 14) / 10 : sinceDawn / 14;
  const altitude = Math.sin(progress * Math.PI);
  const distanceFromNoon = Math.abs(sinceDawn - 7);
  const distance = Math.min(distanceFromNoon, 24 - distanceFromNoon);
  const sky = {
    "--orbit-x": 23 + 50 * progress + "%",
    "--orbit-y": 32 - 16 * altitude + "%",
    "--visibility": Math.min(1, altitude * 6),
    "--night": Math.max(0, Math.min(1, (distance - 5.8) / 2.2)),
    "--twilight": Math.max(0, 1 - Math.abs(distance - 6) / 2.5),
  } as CSSProperties;

  return (
    <div
      className="time-landscape"
      style={sky}
      data-moon={moon}
      data-morning={minutes < 720}
      aria-hidden
    >
      <div className="time-sky" />
      <div className="time-stars" />
      <div className="time-orb" />
      <div className="time-reflection" />
    </div>
  );
}

export default function TimePickerDemo() {
  const [minutes, setMinutes] = useState(18 * 60 + 30);
  const [playFrom, setPlayFrom] = useState<number | null>(null);
  const playing = playFrom !== null;

  useEffect(() => {
    if (playFrom === null) return;
    const initial = playFrom;
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      // 1초에 한 시간씩, 한 바퀴를 돌면 재생을 시작한 시각으로 돌아간다.
      const elapsed = Math.max(0, Math.floor(((now - start) * 60) / 1000));
      if (elapsed >= 1440) {
        setMinutes(initial);
        setPlayFrom(null);
        return;
      }
      setMinutes((initial + elapsed) % 1440);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playFrom]);

  return (
    <section className="demo-surface time-scene">
      <div className="time-card">
        <div className="time-view">
          <Lake minutes={minutes} />
          <h2>
            <Trees aria-hidden size={21} />
            물안개 산장
          </h2>
          <button
            type="button"
            className="time-play"
            onClick={() => setPlayFrom(playing ? null : minutes)}
          >
            {playing ? (
              <Pause aria-hidden size={14} />
            ) : (
              <Play aria-hidden size={14} />
            )}
            {playing ? "멈추기" : "하루 재생"}
          </button>
        </div>
        <div onFocusCapture={() => setPlayFrom(null)}>
          <TimePicker
            label="도착 시간"
            value={minutes}
            presets={presets}
            onChange={(next) => {
              setPlayFrom(null);
              setMinutes(next);
            }}
          />
        </div>
      </div>
    </section>
  );
}
