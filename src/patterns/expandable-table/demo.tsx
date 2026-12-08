"use client";

import { useState } from "react";
import {
  ExpandableTable,
  type ExpandableColumn,
  type TableSort,
} from "./component";

type Status = "접수" | "시안 확인" | "인쇄 중" | "배송 중" | "완료";
type Proof = { round: string; date: string; note: string };
type Order = {
  id: string;
  item: string;
  quantity: number;
  unit: string;
  status: Status;
  amount: number;
  options: readonly { name: string; value: string }[];
  proofs: readonly Proof[];
  delivery: { method: string; place: string };
};

// 예제 주문 목록. 실제 주문 시스템에 저장하거나 보내지 않는다.
const orders: readonly Order[] = [
  {
    id: "2412",
    item: "명함 2종",
    quantity: 400,
    unit: "장",
    status: "시안 확인",
    amount: 36000,
    options: [
      { name: "용지", value: "스노우지 300g" },
      { name: "크기", value: "90 x 50mm" },
      { name: "후가공", value: "양면 무광 코팅" },
    ],
    proofs: [
      { round: "1차 시안", date: "12월 7일", note: "이름 글꼴 확인 중" },
    ],
    delivery: { method: "매장 수령", place: "골목 인쇄소 1층 카운터" },
  },
  {
    id: "2409",
    item: "겨울 메뉴판",
    quantity: 20,
    unit: "장",
    status: "인쇄 중",
    amount: 64000,
    options: [
      { name: "용지", value: "아트지 250g" },
      { name: "크기", value: "A4" },
      { name: "후가공", value: "유광 코팅, 모서리 둥글게" },
    ],
    proofs: [
      { round: "1차 시안", date: "12월 2일", note: "가격 표기 수정" },
      { round: "2차 시안", date: "12월 4일", note: "확정" },
    ],
    delivery: { method: "직접 배달", place: "골목 1길 8, 카페 소담" },
  },
  {
    id: "2411",
    item: "연말 감사 엽서",
    quantity: 300,
    unit: "장",
    status: "접수",
    amount: 99000,
    options: [
      { name: "용지", value: "랑데뷰 240g" },
      { name: "크기", value: "148 x 100mm" },
      { name: "후가공", value: "없음" },
    ],
    proofs: [],
    delivery: { method: "택배", place: "골목 3길 21, 2층 꽃집 봄날" },
  },
  {
    id: "2406",
    item: "동아리 소책자",
    quantity: 80,
    unit: "부",
    status: "배송 중",
    amount: 248000,
    options: [
      { name: "용지", value: "표지 아트지 250g, 내지 모조지 100g" },
      { name: "크기", value: "A5, 48쪽" },
      { name: "제본", value: "중철" },
    ],
    proofs: [
      { round: "1차 시안", date: "11월 24일", note: "목차 쪽 번호 수정" },
      { round: "2차 시안", date: "11월 26일", note: "표지 사진 교체" },
      { round: "3차 시안", date: "11월 28일", note: "뒤표지 후원 문구 추가" },
      { round: "4차 시안", date: "12월 1일", note: "확정" },
    ],
    delivery: { method: "택배", place: "골목 5길 3, 주민 센터 2층 동아리방" },
  },
  {
    id: "2410",
    item: "매장 원형 스티커",
    quantity: 1000,
    unit: "장",
    status: "인쇄 중",
    amount: 52000,
    options: [
      { name: "용지", value: "유포지 스티커" },
      { name: "크기", value: "지름 50mm" },
      { name: "후가공", value: "칼선 재단" },
    ],
    proofs: [{ round: "1차 시안", date: "12월 3일", note: "확정" }],
    delivery: { method: "매장 수령", place: "골목 인쇄소 1층 카운터" },
  },
  {
    id: "2405",
    item: "공연 포스터",
    quantity: 50,
    unit: "장",
    status: "완료",
    amount: 125000,
    options: [
      { name: "용지", value: "백색 모조지 150g" },
      { name: "크기", value: "A2" },
      { name: "후가공", value: "없음" },
    ],
    proofs: [
      { round: "1차 시안", date: "11월 20일", note: "공연 날짜 강조" },
      { round: "2차 시안", date: "11월 21일", note: "확정" },
    ],
    delivery: { method: "직접 배달", place: "골목 2길 15, 소극장 마당" },
  },
  {
    id: "2408",
    item: "행사 전단지",
    quantity: 2000,
    unit: "장",
    status: "시안 확인",
    amount: 88000,
    options: [
      { name: "용지", value: "아트지 100g" },
      { name: "크기", value: "A4 양면" },
      { name: "후가공", value: "없음" },
    ],
    proofs: [
      { round: "1차 시안", date: "12월 5일", note: "지도 위치 수정" },
      { round: "2차 시안", date: "12월 8일", note: "고객 확인 기다리는 중" },
    ],
    delivery: { method: "택배", place: "골목 4길 9, 시장 상인회 사무실" },
  },
  {
    id: "2407",
    item: "도장 쿠폰 카드",
    quantity: 500,
    unit: "장",
    status: "완료",
    amount: 41000,
    options: [
      { name: "용지", value: "크라프트지 300g" },
      { name: "크기", value: "86 x 54mm" },
      { name: "후가공", value: "없음" },
    ],
    proofs: [{ round: "1차 시안", date: "11월 27일", note: "확정" }],
    delivery: { method: "매장 수령", place: "골목 인쇄소 1층 카운터" },
  },
];

// 상태는 작업 순서대로 정렬한다.
const statusRank = new Map<Status, number>([
  ["접수", 0],
  ["시안 확인", 1],
  ["인쇄 중", 2],
  ["배송 중", 3],
  ["완료", 4],
]);
const statusTone = new Map<Status, string>([
  ["접수", "new"],
  ["시안 확인", "proof"],
  ["인쇄 중", "print"],
  ["배송 중", "ship"],
  ["완료", "done"],
]);

function formatNumber(value: number) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function StatusBadge({ status }: { status: Status }) {
  return (
    <span className="xtable-status" data-tone={statusTone.get(status)}>
      {status}
    </span>
  );
}

const columns: readonly ExpandableColumn<Order>[] = [
  {
    key: "id",
    label: "주문 번호",
    rowHeader: true,
    width: "7.5rem",
    render: (order) => order.id,
    sortValue: (order) => Number(order.id),
  },
  { key: "item", label: "품목", render: (order) => order.item },
  {
    key: "quantity",
    label: "수량",
    align: "end",
    width: "6.5rem",
    render: (order) => `${formatNumber(order.quantity)}${order.unit}`,
    sortValue: (order) => order.quantity,
  },
  {
    key: "status",
    label: "상태",
    width: "7.5rem",
    render: (order) => <StatusBadge status={order.status} />,
    sortValue: (order) => statusRank.get(order.status) ?? 0,
  },
  {
    key: "amount",
    label: "금액",
    align: "end",
    width: "7.5rem",
    render: (order) => `${formatNumber(order.amount)}원`,
    sortValue: (order) => order.amount,
  },
];

function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="xtable-order">
      <div className="xtable-order-part">
        <h3>옵션</h3>
        <dl className="xtable-order-options">
          {order.options.map((option) => (
            <div key={option.name}>
              <dt>{option.name}</dt>
              <dd>{option.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="xtable-order-part">
        <h3>시안 이력</h3>
        {order.proofs.length ? (
          <ol className="xtable-order-proofs">
            {order.proofs.map((proof) => (
              <li key={proof.round}>
                <b>{proof.round}</b>
                <span className="xtable-order-date">{proof.date}</span>
                <span>{proof.note}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="xtable-order-empty">아직 보낸 시안이 없어요.</p>
        )}
      </div>
      <div className="xtable-order-part">
        <h3>배송지</h3>
        <p className="xtable-order-delivery">
          <b>{order.delivery.method}</b>
          <span>{order.delivery.place}</span>
        </p>
      </div>
    </div>
  );
}

export default function ExpandableTableDemo() {
  const [expanded, setExpanded] = useState<string[]>(["2412"]);
  const [sort, setSort] = useState<TableSort | null>({
    key: "id",
    direction: "descending",
  });

  return (
    <section className="demo-surface xtable-scene">
      <div className="xtable-panel">
        <div className="xtable-panel-head">
          <p className="xtable-eyebrow">골목 인쇄소</p>
          <h2>12월 주문 목록</h2>
          <p className="xtable-lead">
            행을 펼치면 옵션, 시안 이력, 배송지를 같은 자리에서 볼 수 있어요.
            여러 행을 함께 펼친 채로 정렬해도 펼친 행이 따라가요.
          </p>
        </div>
        <ExpandableTable
          label="골목 인쇄소 12월 주문"
          columns={columns}
          rows={orders}
          getRowId={(order) => order.id}
          getRowLabel={(order) => `주문 ${order.id}`}
          renderDetail={(order) => <OrderDetail order={order} />}
          expanded={expanded}
          onExpandedChange={setExpanded}
          sort={sort}
          onSortChange={setSort}
          emptyText="주문이 없어요."
        />
        <p className="xtable-note">
          예제라서 실제 주문 시스템에 저장하지 않고 이 화면에서만 펼치고
          정렬해요.
        </p>
      </div>
    </section>
  );
}
