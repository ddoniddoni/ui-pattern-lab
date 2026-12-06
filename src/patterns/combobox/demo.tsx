"use client";
import { useState } from "react";
import { Combobox } from "./component";
const rooms = [
  "기록실",
  "디지털 기록실",
  "자료 열람실",
  "인쇄실",
  "사진 보관실",
  "영상 편집실",
];
export default function ComboboxDemo() {
  const [room, setRoom] = useState("");
  return (
    <section className="demo-surface lab-scene tone-sage">
      <div className="lab-paper">
        <h2>공간 예약</h2>
        <Combobox label="공간 검색" options={rooms} onSelect={setRoom} />
        <p role="status">
          {room
            ? "선택한 공간은 " + room + "입니다."
            : "예약할 공간을 선택하세요."}
        </p>
      </div>
    </section>
  );
}
