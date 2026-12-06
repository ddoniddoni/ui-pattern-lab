"use client";
import { useState } from "react";
import { SelectField } from "./component";
const rooms = ["기록실", "열람실", "인쇄실"];
export default function SelectDemo() {
  const [room, setRoom] = useState(rooms[0]),
    [locked, setLocked] = useState(false);
  return (
    <section className="demo-surface lab-scene tone-sage">
      <div className="lab-paper">
        <h2>공간 예약</h2>
        <SelectField
          label="작업 공간"
          options={rooms}
          value={room}
          onChange={setRoom}
          disabled={locked}
        />
        <label className="lab-check">
          <input
            type="checkbox"
            checked={locked}
            onChange={(e) => setLocked(e.target.checked)}
          />
          선택 잠금
        </label>
        <p role="status">선택한 공간은 {room}입니다.</p>
      </div>
    </section>
  );
}
