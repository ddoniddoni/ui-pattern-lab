import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { comparisons } from "@/lib/catalog/comparisons";
export function ComparisonLinks() {
  return (
    <section className="comparison-links">
      <h2>
        비교 가이드 <small>{comparisons.length}개</small>
      </h2>
      {comparisons.map((c) => (
        <Link key={c.slug} href={"/compare/" + c.slug} prefetch={false}>
          <span>{c.title}</span>
          <ArrowUpRight aria-hidden size={18} />
        </Link>
      ))}
    </section>
  );
}
