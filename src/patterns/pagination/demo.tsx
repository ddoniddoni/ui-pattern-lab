"use client";
import { useState } from "react";
import { Pagination } from "./component";
const notes = Array.from(
  { length: 30 },
  (_, i) =>
    ["간판 조사", "활자 견본", "인터뷰 기록", "거리 지도", "인쇄 노트"][i % 5] +
    " " +
    String(i + 1).padStart(2, "0"),
);
export default function PaginationDemo() {
  const [page, setPage] = useState(1);
  return (
    <section className="demo-surface lab-scene tone-blue">
      <div className="lab-paper">
        <h2>기록 목록</h2>
        <p role="status">
          전체 30건 중 {(page - 1) * 5 + 1}–{page * 5}건
        </p>
        <ul className="lab-list">
          {notes.slice((page - 1) * 5, page * 5).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <Pagination
          page={page}
          total={Math.ceil(notes.length / 5)}
          onChange={setPage}
        />
      </div>
    </section>
  );
}
