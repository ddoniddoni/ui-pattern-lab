"use client";

import { Plane } from "lucide-react";
import { useState } from "react";
import { HoldToConfirm } from "./component";

const initialBalance = 450000;
const deposit = 50000;
const goal = 1000000;

export default function HoldToConfirmDemo() {
  const [balance, setBalance] = useState(initialBalance);
  const percent = Math.round((balance / goal) * 100);
  return (
    <section className="demo-surface savings-scene">
      <div className="savings-card">
        <h2>
          <span>
            <Plane size={21} aria-hidden />
          </span>
          여행 저금통
        </h2>
        <div className="savings-total">
          <strong>{balance.toLocaleString("ko-KR")}원</strong>
          <span>{percent}%</span>
        </div>
        <div className="savings-track" aria-hidden>
          <span style={{ width: percent + "%" }} />
        </div>
        <p className="savings-goal">목표 {goal.toLocaleString("ko-KR")}원</p>
        <HoldToConfirm
          label="5만 원 모으기"
          onConfirm={() => setBalance((amount) => amount + deposit)}
          onReset={() => setBalance(initialBalance)}
        />
      </div>
    </section>
  );
}
