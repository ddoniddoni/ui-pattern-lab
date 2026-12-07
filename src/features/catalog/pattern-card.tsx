import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Thumbnail } from "./thumbnail";
import type { patterns } from "@/lib/catalog";
import { highlightParts } from "@/lib/catalog/search";
import { FavoriteButton } from "@/features/favorites/favorite-button";

function Highlight({ text, query }: { text: string; query: string }) {
  return highlightParts(text, query).map((part, index) =>
    part.matched ? <mark key={index}>{part.text}</mark> : part.text,
  );
}

export function PatternCard({
  pattern,
  query = "",
}: {
  pattern: (typeof patterns)[number];
  query?: string;
}) {
  const ready = pattern.status === "ready";
  const isStatic = ready && pattern.demo.mode === "static";
  const keywords = query
    ? [...new Set([...pattern.aliases, ...pattern.tags])].filter((term) =>
        highlightParts(term, query).some((part) => part.matched),
      )
    : [];
  return (
    <article
      className={`pattern-card ${ready ? "ready-card" : ""}`}
      data-static={isStatic || undefined}
    >
      <Thumbnail slug={pattern.slug} />
      <div className="card-info">
        <div className="card-meta">
          <span lang="en">
            <Highlight text={pattern.titleEn} query={query} />
          </span>
          <small
            className={ready && !isStatic ? "ready-status" : "muted-status"}
          >
            {isStatic ? "정적" : ready ? "데모 가능" : "준비 중"}
          </small>
        </div>
        {ready ? (
          <Link
            className="card-detail"
            href={`/patterns/${pattern.slug}`}
            prefetch={false}
          >
            <h3>
              <span>
                <Highlight text={pattern.titleKo} query={query} />
              </span>
              <ArrowUpRight aria-hidden size={18} />
            </h3>
          </Link>
        ) : (
          <h3>
            <Highlight text={pattern.titleKo} query={query} />
          </h3>
        )}
        <p>
          <Highlight text={pattern.summary} query={query} />
        </p>
        {!!keywords.length && (
          <p className="matched-keywords">
            일치한 키워드{" "}
            {keywords.map((term) => (
              <span key={term}>
                <Highlight text={term} query={query} />
              </span>
            ))}
          </p>
        )}
        {ready && <FavoriteButton pattern={pattern} />}
      </div>
    </article>
  );
}
