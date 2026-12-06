import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { comparisons } from "@/lib/catalog/comparisons";
import { readyPatterns } from "@/lib/catalog";
import { DemoHost } from "@/components/ui/demo-host";
import { pageMetadata } from "@/lib/site";
import "@/styles/demo.css";
import "@/styles/pattern-detail.css";
export const dynamicParams = false;
export const generateStaticParams = () =>
  comparisons.map(({ slug }) => ({ slug }));
function findComparison(slug: string) {
  const item = comparisons.find((c) => c.slug === slug);
  if (!item) notFound();
  return item;
}
export async function generateMetadata({
  params,
}: PageProps<"/compare/[slug]">) {
  const c = findComparison((await params).slug);
  return pageMetadata(c.title, c.summary, "/compare/" + c.slug);
}
export default async function ComparePage({
  params,
}: PageProps<"/compare/[slug]">) {
  const c = findComparison((await params).slug);
  const pair = c.patterns.map((slug) =>
    readyPatterns.find((p) => p.slug === slug)!,
  );
  return (
    <main id="main" className="wrap detail-page">
      <nav className="breadcrumbs" aria-label="현재 위치">
        <Link href="/#comparisons">비교 가이드</Link>
        <span aria-hidden>›</span>
        <span aria-current="page">{c.title}</span>
      </nav>
      <div className="detail-intro">
        <h1>{c.title}</h1>
        <p>{c.summary}</p>
      </div>
      <div className="compare-grid">
        {pair.map((p) => (
          <section
            className="compare-example"
            key={p.slug}
            aria-label={p.titleKo}
          >
            <div className="compare-heading">
              <h2>{p.titleKo}</h2>
              <Link href={"/patterns/" + p.slug}>
                {p.titleKo} 상세 <ArrowUpRight aria-hidden size={14} />
              </Link>
            </div>
            <DemoHost {...p} />
          </section>
        ))}
      </div>
      <section className="compare-criteria">
        <h2>선택 기준</h2>
        {c.criteria.map((row) => (
          <section key={row.question}>
            <h3>{row.question}</h3>
            <dl>
              {row.answers.map((answer, i) => (
                <div key={pair[i].slug}>
                  <dt>{pair[i].titleKo}</dt>
                  <dd>{answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </section>
      <Link className="return-link" href="/#comparisons">
        비교 가이드 목록으로
      </Link>
    </main>
  );
}
