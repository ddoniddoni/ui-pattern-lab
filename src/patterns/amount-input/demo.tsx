"use client";

import { Wallet } from "lucide-react";
import { useState } from "react";
import { AmountInput } from "./component";

const balance = 1250000;
const shortcuts = [1, 5, 10];

export default function AmountInputDemo() {
  const [amount, setAmount] = useState<number | null>(null);
  const remaining = balance - (amount ?? 0);
  const over = remaining < 0;
  const displayedBalance = (over ? balance : remaining).toLocaleString("ko-KR");
  return (
    <section className="demo-surface transfer-scene">
      <div className="transfer">
        <AmountInput
          label="얼마를 보낼까요?"
          value={amount}
          onChange={setAmount}
          error={
            over
              ? "잔액보다 " +
                (-remaining).toLocaleString("ko-KR") +
                "원 많아요."
              : undefined
          }
        />
        <div
          className="transfer-shortcuts"
          role="group"
          aria-label="빠른 금액 입력"
        >
          {shortcuts.map((step) => (
            <button
              key={step}
              type="button"
              aria-label={step + "만 원 더하기"}
              disabled={remaining < step * 10000}
              onClick={() => setAmount((amount ?? 0) + step * 10000)}
            >
              +{step}만
            </button>
          ))}
          <button type="button" onClick={() => setAmount(balance)}>
            전액
          </button>
        </div>
        <div className="transfer-balance">
          <Wallet size={18} aria-hidden />
          <span>{amount && !over ? "보낸 후 잔액" : "현재 잔액"}</span>
          <strong>
            <span className="sr-only">{displayedBalance}원</span>
            <span aria-hidden="true" className="transfer-digits">
              {/* 원 단위부터 자릿수를 세어 바뀐 숫자만 다시 등장시킨다. */}
              {Array.from(displayedBalance, (digit, index) => (
                <span key={displayedBalance.length - index + "-" + digit}>
                  {digit}
                </span>
              ))}
              원
            </span>
          </strong>
        </div>
        <div className="transfer-track" aria-hidden="true" data-over={over}>
          <div
            style={{
              transform: "scaleX(" + Math.max(0, remaining / balance) + ")",
            }}
          />
        </div>
      </div>
    </section>
  );
}
