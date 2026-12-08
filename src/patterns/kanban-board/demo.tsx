"use client";

import { useState } from "react";
import { KanbanBoard } from "./component";
import { moveCard, type KanbanCard, type KanbanColumn } from "./kanban-move";

type Job = KanbanCard & { detail: string; due: string };

// 인쇄기가 세 대라 인쇄 중 열에는 작업을 3개까지만 둔다.
const columns: KanbanColumn[] = [
  { id: "received", title: "접수" },
  { id: "printing", title: "인쇄 중", limit: 3 },
  { id: "finishing", title: "후가공" },
  { id: "done", title: "완료" },
];

const jobs: Job[] = [
  {
    id: "menu",
    columnId: "received",
    title: "카페 메뉴판",
    detail: "A3 코팅 20장",
    due: "오늘 17시",
  },
  {
    id: "invite",
    columnId: "received",
    title: "돌잔치 초대장",
    detail: "엽서 120장",
    due: "내일 오전",
  },
  {
    id: "sticker",
    columnId: "received",
    title: "빵집 원형 스티커",
    detail: "지름 5cm 500개",
    due: "금요일",
  },
  {
    id: "zine",
    columnId: "printing",
    title: "독서 모임 소책자",
    detail: "A5 중철 40부",
    due: "오늘 15시",
  },
  {
    id: "card",
    columnId: "printing",
    title: "치과 명함",
    detail: "양면 200장",
    due: "오늘 18시",
  },
  {
    id: "flyer",
    columnId: "finishing",
    title: "학원 전단지",
    detail: "재단 1,000장",
    due: "오늘 16시",
  },
  {
    id: "label",
    columnId: "done",
    title: "꽃집 쇼핑백 라벨",
    detail: "유광 300장",
    due: "포장 끝",
  },
];

export default function KanbanBoardDemo() {
  const [cards, setCards] = useState(jobs);

  return (
    <section className="demo-surface kanban-scene">
      <div className="press-board">
        <p className="press-eyebrow">골목 인쇄소</p>
        <h2>오늘 작업 진행판</h2>
        <p className="press-lead">
          인쇄기가 세 대라서 인쇄 중 열에는 작업을 3개까지만 둘 수 있어요.
        </p>
        <KanbanBoard
          label="인쇄 작업 진행판"
          columns={columns}
          cards={cards}
          onMove={(cardId, columnId, index) =>
            setCards((current) => moveCard(current, cardId, columnId, index))
          }
          renderCard={(job) => (
            <div className="press-job">
              <strong className="press-title">{job.title}</strong>
              <span className="press-detail">{job.detail}</span>
              <span
                className="press-due"
                data-urgent={job.due.startsWith("오늘")}
              >
                {job.due}
              </span>
            </div>
          )}
        />
        <p className="press-note">
          예제라서 실제 주문이나 인쇄기와 연결되지 않아요.
        </p>
      </div>
    </section>
  );
}
