"use client";
import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import {
  groupsByKind,
  matchesKind,
  patterns,
  type PatternKind,
} from "@/lib/catalog";
import { searchPatterns } from "@/lib/catalog/search";
import { CategoryNav } from "./category-nav";
import { PatternCard } from "./pattern-card";
import {
  readFilters,
  useCatalogQuery,
  type CategoryFilter,
} from "./use-catalog-query";

const kinds = [
  { id: "all", label: "전체 유형" },
  { id: "static", label: "정적" },
  { id: "interactive", label: "인터랙티브" },
] as const;

export function CatalogFromUrl({ children }: { children: ReactNode }) {
  const params = useSearchParams();
  const filters = readFilters(params);
  useEffect(() => {
    const url = new URL(location.href);
    if (url.searchParams.toString() !== params.toString()) return;
    if (!filters.query) url.searchParams.delete("q");
    if (filters.category === "catalog") url.searchParams.delete("category");
    if (filters.kind === "all") url.searchParams.delete("kind");
    if (url.href !== location.href) history.replaceState(null, "", url);
  }, [params, filters.query, filters.category, filters.kind]);
  return <Catalog {...filters}>{children}</Catalog>;
}
export function Catalog({
  query = "",
  category = "catalog",
  kind = "all",
  restoring = false,
  children,
}: {
  query?: string;
  category?: CategoryFilter;
  kind?: PatternKind;
  restoring?: boolean;
  children?: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const search = useCatalogQuery(query, input);
  const q = search.value.trim();
  const groups = groupsByKind[kind];
  const allMatches = searchPatterns(patterns, q);
  const matches = allMatches.filter((item) => matchesKind(item, kind));
  const results =
    category === "catalog"
      ? matches
      : matches.filter((item) => item.categoryId === category);
  const sections = [
    { id: "catalog" as const, label: "전체 패턴", count: matches.length },
    ...groups.map(({ id, label }) => ({
      id,
      label,
      count: matches.filter((item) => item.categoryId === id).length,
    })),
  ];
  const browsing = !q && category === "catalog";

  function clear() {
    search.edit("");
    search.commit("");
    input.current?.focus();
  }
  return (
    <main id="main" className="wrap catalog-page">
      <div className="catalog-heading">
        <div>
          <h1>
            패턴 카탈로그
            <span className="title-stop" aria-hidden />
          </h1>
          <div className="kind-switch" role="group" aria-label="컴포넌트 유형">
            {kinds.map(({ id, label }) => (
              <button
                type="button"
                key={id}
                disabled={restoring}
                aria-pressed={kind === id}
                onClick={() => {
                  if (kind !== id) search.chooseKind(id);
                }}
              >
                {label}
                <span>
                  {allMatches.filter((item) => matchesKind(item, id)).length}
                </span>
              </button>
            ))}
          </div>
        </div>
        <search className="search-field" aria-busy={restoring}>
          <Search size={20} aria-hidden />
          <input
            ref={input}
            type="search"
            disabled={restoring}
            aria-label="패턴 검색"
            aria-keyshortcuts="/"
            placeholder="이름이나 키워드로 검색"
            value={search.value}
            onChange={(event) => search.edit(event.target.value)}
            onCompositionStart={search.startComposition}
            onCompositionEnd={(event) =>
              search.endComposition(event.currentTarget.value)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing)
                search.commit(event.currentTarget.value);
            }}
            onBlur={(event) => search.commit(event.currentTarget.value)}
          />
          {search.value ? (
            <button type="button" aria-label="검색 입력 지우기" onClick={clear}>
              <X size={16} aria-hidden />
            </button>
          ) : (
            !restoring && <kbd aria-hidden>/</kbd>
          )}
        </search>
      </div>
      <div
        key={kind}
        className="filter-strip"
        data-kind={kind}
        role="group"
        aria-label="분류 필터"
      >
        {sections.map((section) => (
          <button
            type="button"
            key={section.id}
            aria-pressed={category === section.id}
            disabled={restoring}
            onClick={() => search.choose(section.id)}
          >
            {section.id === "catalog" ? "전체" : section.label}
          </button>
        ))}
      </div>
      <div className="catalog-layout">
        <CategoryNav
          items={sections}
          filter={
            browsing ? undefined : { selected: category, choose: search.choose }
          }
        />
        <div className="catalog-content" id="catalog">
          <div className="catalog-count" role="status">
            <span>
              {browsing ? "등록 패턴" : "검색 결과"} <b>{results.length}</b>개
            </span>
          </div>
          {browsing ? (
            groups.map((group) => (
              <section
                className="pattern-group"
                key={group.id}
                id={group.id}
                aria-labelledby={"title-" + group.id}
              >
                <h2 id={"title-" + group.id}>
                  {group.label}
                  <span>{String(group.items.length).padStart(2, "0")}</span>
                </h2>
                <div className="card-grid">
                  {group.items.map((pattern) => (
                    <PatternCard key={pattern.slug} pattern={pattern} />
                  ))}
                </div>
              </section>
            ))
          ) : results.length ? (
            <div className="card-grid">
              {results.map((pattern) => (
                <PatternCard key={pattern.slug} pattern={pattern} query={q} />
              ))}
            </div>
          ) : (
            <section className="empty-results">
              <h2>
                {q
                  ? "검색 결과가 없습니다"
                  : "이 분류에 등록된 패턴이 없습니다"}
              </h2>
              <p>다른 분류나 검색어로 다시 찾아보세요.</p>
              <div>
                {q && (
                  <button type="button" onClick={clear}>
                    검색어 지우기
                  </button>
                )}
                {category !== "catalog" && (
                  <button
                    type="button"
                    onClick={() => search.choose("catalog")}
                  >
                    전체 분류에서 보기
                  </button>
                )}
              </div>
            </section>
          )}
          {kind !== "static" && <div id="comparisons">{children}</div>}
        </div>
      </div>
    </main>
  );
}
