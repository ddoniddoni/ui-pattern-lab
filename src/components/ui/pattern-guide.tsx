import Link from "next/link";
import type { ReadyPattern } from "@/lib/catalog";
import { findPattern } from "@/lib/catalog";
import type { PatternGuide as Guide } from "@/lib/catalog/guide-types";

export function PatternGuide({
  pattern,
  guide,
}: {
  pattern: ReadyPattern;
  guide: Guide;
}) {
  const alternative = findPattern(guide.alternative.slug)!;
  return (
    <div className="guide-block">
      <p className="alias-list">
        <b>다른 이름</b> {pattern.aliases.join(", ")}
      </p>
      <section aria-labelledby="guide-title">
        <h2 id="guide-title">사용 가이드</h2>
        <div className="guide-row">
          <h3>{pattern.demo.mode === "static" ? "구성 방식" : "조작 방법"}</h3>
          <p>{guide.steps}</p>
        </div>
        <div className="guide-row">
          <h3>이럴 때 사용하세요</h3>
          <ul>
            {guide.use.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="guide-row">
          <h3>피해야 할 상황</h3>
          <p>{guide.avoid}</p>
        </div>
        <div className="guide-row">
          <h3>접근성</h3>
          <ul>
            {guide.accessibility.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </section>
      <section className="related-pattern">
        <h2>관련 패턴</h2>
        {alternative.status === "ready" ? (
          <Link href={`/patterns/${alternative.slug}`}>
            {alternative.titleKo} ↗
          </Link>
        ) : (
          <strong>
            {alternative.titleKo} <small>준비 중</small>
          </strong>
        )}
        <p>{guide.alternative.reason}</p>
      </section>
    </div>
  );
}
