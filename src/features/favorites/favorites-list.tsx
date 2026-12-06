"use client";
import Link from "next/link";
import { readyPatterns } from "@/lib/catalog";
import { PatternCard } from "@/features/catalog/pattern-card";
import { useFavorites } from "./provider";

export function FavoritesList() {
  const { hydrated, slugs } = useFavorites();
  if (!hydrated)
    return (
      <p role="status" className="catalog-count">
        즐겨찾기를 불러오는 중…
      </p>
    );
  const saved = slugs.flatMap((slug) =>
    readyPatterns.filter((pattern) => pattern.slug === slug),
  );
  if (!saved.length)
    return (
      <section className="empty-results">
        <h2>아직 저장한 패턴이 없습니다</h2>
        <p>카드의 책갈피 버튼을 누르면 여기에 모입니다.</p>
        <Link href="/">패턴 탐색하기</Link>
      </section>
    );
  return (
    <>
      <p role="status" className="catalog-count">
        저장한 패턴 {saved.length}개
      </p>
      <div className="card-grid">
        {saved.map((pattern) => (
          <PatternCard key={pattern.slug} pattern={pattern} />
        ))}
      </div>
    </>
  );
}
