"use client";
import { useState } from "react";
export type RecordRow = { name: string; pages: number };
export function DataTable({ rows }: { rows: readonly RecordRow[] }) {
  const [sort, setSort] = useState<{
    key: keyof RecordRow;
    ascending: boolean;
  }>({ key: "name", ascending: true });
  const ordered = [...rows].sort(
    (a, b) =>
      (sort.key === "name"
        ? a.name.localeCompare(b.name, "ko")
        : a.pages - b.pages) * (sort.ascending ? 1 : -1),
  );
  function heading(key: keyof RecordRow, label: string) {
    const active = sort.key === key;
    return (
      <th
        scope="col"
        aria-sort={
          active ? (sort.ascending ? "ascending" : "descending") : undefined
        }
      >
        <button
          type="button"
          onClick={() =>
            setSort({ key, ascending: active ? !sort.ascending : true })
          }
        >
          {label}{" "}
          <span aria-hidden>{active ? (sort.ascending ? "↑" : "↓") : "↕"}</span>
        </button>
      </th>
    );
  }
  return (
    <div
      className="lab-table-scroll"
      role="region"
      aria-label="소장 자료 표"
      tabIndex={0}
    >
      <table>
        <caption>소장 자료 {rows.length}건</caption>
        <thead>
          <tr>
            {heading("name", "자료명")}
            {heading("pages", "쪽수")}
          </tr>
        </thead>
        <tbody>
          {ordered.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              <td>{row.pages}</td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={2}>조건에 맞는 자료가 없습니다.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
