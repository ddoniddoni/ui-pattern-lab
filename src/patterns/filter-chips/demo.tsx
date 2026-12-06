"use client";
import { useState } from "react";
import { FilterChips } from "./component";
const items = [
  { name: "종이 견본", tags: ["인쇄", "공개"] },
  { name: "비공개 교정쇄", tags: ["인쇄"] },
  { name: "거리 사진", tags: ["사진", "공개"] },
  { name: "암실 기록", tags: ["사진"] },
];
export default function FilterDemo() {
  const [selected, setSelected] = useState<string[]>([]);
  const results = items.filter((item) =>
    selected.every((t) => item.tags.includes(t)),
  );
  return (
    <section className="demo-surface lab-scene tone-lilac">
      <div className="lab-paper">
        <h2>자료 선별</h2>
        <FilterChips
          options={["인쇄", "사진", "공개"]}
          selected={selected}
          onChange={setSelected}
        />
        <p role="status">검색 결과 {results.length}건</p>
        <div className="lab-filter-results">
          {results.length ? (
            <ul className="lab-list">
              {results.map((r) => (
                <li key={r.name}>{r.name}</li>
              ))}
            </ul>
          ) : (
            <p>함께 충족하는 자료가 없습니다. 조건을 해제해 보세요.</p>
          )}
        </div>
      </div>
    </section>
  );
}
