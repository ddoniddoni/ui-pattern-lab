"use client";
import { useState } from "react";
import { WorkshopForm } from "./component";
export default function FormDemo() {
  const [name, setName] = useState("");
  return (
    <section className="demo-surface lab-scene tone-sage">
      <div className="lab-paper">
        <h2>워크숍 참가 신청</h2>
        {name ? (
          <p role="status">{name}님의 연습용 신청이 완료됐습니다.</p>
        ) : (
          <WorkshopForm onSuccess={setName} />
        )}
      </div>
    </section>
  );
}
