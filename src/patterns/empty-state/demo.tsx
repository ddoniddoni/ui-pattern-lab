"use client";
import { useState } from "react";
import { EmptyState } from "./component";
export default function EmptyDemo() {
  const [items, setItems] = useState<string[]>([]),
    [query, setQuery] = useState("");
  const matches = items.filter((s) => s.includes(query.trim()));
  return (
    <section className="demo-surface lab-scene lab-expandable tone-peach">
      <div className="lab-paper">
        <h2>수집 노트</h2>
        {items.length === 0 ? (
          <EmptyState
            title="첫 노트를 추가하세요"
            description="수집한 기록이 여기에 모입니다."
            action={
              <button
                type="button"
                className="action-button primary"
                onClick={() => setItems(["거리의 간판", "종이 견본"])}
              >
                샘플 노트 추가
              </button>
            }
          />
        ) : (
          <>
            <label className="lab-field">
              노트 검색
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {matches.length ? (
              <ul className="lab-list">
                {matches.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="찾은 노트가 없습니다"
                description="검색어를 지우면 모든 노트를 볼 수 있습니다."
                action={
                  <button
                    type="button"
                    className="action-button"
                    onClick={() => setQuery("")}
                  >
                    검색어 지우기
                  </button>
                }
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
