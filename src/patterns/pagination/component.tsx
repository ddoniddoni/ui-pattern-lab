"use client";
export function Pagination({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (page: number) => void;
}) {
  return (
    <nav className="lab-pages" aria-label="자료 페이지">
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        이전
      </button>
      {Array.from({ length: total }, (_, i) => (
        <button
          type="button"
          key={i}
          aria-label={i + 1 + "페이지"}
          aria-current={i + 1 === page ? "page" : undefined}
          onClick={() => onChange(i + 1)}
        >
          {i + 1}
        </button>
      ))}
      <button
        type="button"
        disabled={page === total}
        onClick={() => onChange(page + 1)}
      >
        다음
      </button>
    </nav>
  );
}
