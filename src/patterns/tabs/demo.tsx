"use client";

import { NotebookPen } from "lucide-react";
import { Tabs } from "./component";

const sections = [
  {
    id: "notes",
    label: "안건",
    content: (
      <>
        <h3>다음 회의에서 다룰 일</h3>
        <ul>
          <li>첫 화면의 탐색 순서 점검</li>
          <li>모바일 시안 피드백 공유</li>
        </ul>
      </>
    ),
  },
  {
    id: "decisions",
    label: "결정",
    content: (
      <>
        <h3>이번 주에 정한 일</h3>
        <p>첫 방문 화면에는 최근에 편집한 노트를 먼저 보여 줍니다.</p>
      </>
    ),
  },
  {
    id: "tasks",
    label: "할 일",
    content: (
      <>
        <h3>회의가 끝난 뒤</h3>
        <ul>
          <li>시안에 의견 남기기</li>
          <li>다음 회의 시간 정하기</li>
        </ul>
      </>
    ),
  },
];

export default function TabsDemo() {
  return (
    <div className="demo-surface tabs-surface">
      <section className="sample-note tab-notebook" aria-label="회의 노트 예제">
        <div className="sample-title">
          <NotebookPen aria-hidden size={19} />
          <h2>주간 회의 노트</h2>
        </div>
        <Tabs label="회의 노트 내용" items={sections} />
      </section>
    </div>
  );
}
