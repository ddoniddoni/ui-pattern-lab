"use client";

import { useState } from "react";
import { InlineEdit } from "./component";

type Order = { id: string; name: string; detail: string };

// 예제 주문 목록. 실제 주문 시스템에 저장하지 않는다.
const initialOrders: Order[] = [
  {
    id: "2412-031",
    name: "시안 3차 포스터",
    detail: "A2 포스터 50장, 12월 12일 출고",
  },
  {
    id: "2412-027",
    name: "카페 메뉴판 겨울 개편",
    detail: "A4 코팅 20장, 12월 13일 출고",
  },
  {
    id: "2412-019",
    name: "연말 감사 엽서",
    detail: "엽서 300장, 12월 16일 출고",
  },
  {
    id: "2412-008",
    name: "동아리 소책자 겨울호",
    detail: "A5 소책자 80부, 12월 18일 출고",
  },
];
const saveDelay = 600;
const maxName = 40;

function validateName(next: string) {
  return next === "" ? "주문 이름을 입력해 주세요." : undefined;
}

export default function InlineEditDemo() {
  const [orders, setOrders] = useState(initialOrders);
  const [requests, setRequests] = useState(0);

  // 서버 저장을 흉내 낸다. "실패"가 들어간 이름은 거절하는 예시다.
  function saveName(id: string, next: string) {
    setRequests((count) => count + 1);
    return new Promise<void>((resolve, reject) => {
      window.setTimeout(() => {
        if (next.includes("실패")) {
          reject(new Error("저장하지 못했어요. 다시 시도해 주세요."));
          return;
        }
        setOrders((list) =>
          list.map((order) =>
            order.id === id ? { ...order, name: next } : order,
          ),
        );
        resolve();
      }, saveDelay);
    });
  }

  return (
    <section className="demo-surface inline-edit-scene">
      <div className="inline-edit-card">
        <p className="inline-edit-eyebrow">골목 인쇄소</p>
        <h2>주문 목록</h2>
        <p className="inline-edit-lead">
          주문 이름을 누르면 그 자리에서 고칠 수 있어요. 이름에 ‘실패’를 넣으면
          저장에 실패하는 예시를 볼 수 있어요.
        </p>
        <ul className="inline-edit-orders">
          {orders.map((order) => (
            <li key={order.id}>
              <p className="inline-edit-order">
                <b>주문 {order.id}</b> {order.detail}
              </p>
              <InlineEdit
                label="주문 이름"
                shortLabel="이름"
                value={order.name}
                onSave={(next) => saveName(order.id, next)}
                validate={validateName}
                placeholder="주문 이름"
                maxLength={maxName}
              />
            </li>
          ))}
        </ul>
        <p className="inline-edit-note">
          예제라서 서버에 보내지 않고 이 화면에만 반영해요. 저장 요청{" "}
          <b>{requests}</b>번
        </p>
      </div>
    </section>
  );
}
