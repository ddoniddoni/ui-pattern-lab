"use client";
import { useState, useEffect } from "react";
import { LoadingList } from "./component";
export default function SkeletonDemo() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1100);
    return () => clearTimeout(timer);
  }, [loading]);
  return (
    <section className="demo-surface lab-scene tone-peach">
      <div className="lab-paper">
        <h2>최근 노트</h2>
        <LoadingList loading={loading}>
          <ul className="lab-list">
            <li>
              답사 기록 <small>오늘</small>
            </li>
            <li>
              워크숍 정리 <small>어제</small>
            </li>
            <li>
              자료 목록 <small>월요일</small>
            </li>
          </ul>
        </LoadingList>
        <button
          type="button"
          className="action-button"
          disabled={loading}
          onClick={() => setLoading(true)}
        >
          다시 불러오기
        </button>
      </div>
    </section>
  );
}
