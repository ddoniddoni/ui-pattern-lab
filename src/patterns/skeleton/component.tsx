"use client";
import type { ReactNode } from "react";
export function LoadingList({
  loading,
  children,
}: {
  loading: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <p className="sr-only" role="status">
        {loading ? "노트를 불러오는 중" : "노트를 불러왔습니다."}
      </p>
      <div aria-busy={loading} aria-label="최근 노트">
        {loading ? (
          <div className="lab-skeleton" aria-hidden="true">
            {[0, 1, 2].map((n) => (
              <div key={n}>
                <i />
                <b />
              </div>
            ))}
          </div>
        ) : (
          children
        )}
      </div>
    </>
  );
}
