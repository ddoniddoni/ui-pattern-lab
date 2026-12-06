"use client";
import { useState } from "react";
import { DataTable } from "./component";
const rows = [
  "간판",
  "도시",
  "기록",
  "워크숍",
  "사진",
  "종이",
  "활자",
  "지도",
  "제본",
  "필사",
  "여백",
  "인쇄",
].map((name, i) => ({ name: name + " 자료집", pages: 8 + ((i * 17) % 64) }));
export default function TableDemo() {
  const [q, setQ] = useState("");
  return (
    <section className="demo-surface lab-scene tone-lilac">
      <div className="lab-paper">
        <h2>소장 자료 대장</h2>
        <label className="lab-field">
          자료명 검색
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <DataTable rows={rows.filter((row) => row.name.includes(q.trim()))} />
      </div>
    </section>
  );
}
