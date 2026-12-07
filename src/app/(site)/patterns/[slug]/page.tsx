import { pageMetadata } from "@/lib/site";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories, findPattern, patterns } from "@/lib/catalog";
import { DemoHost } from "@/components/ui/demo-host";
import { FavoriteButton } from "@/features/favorites/favorite-button";
import { SourceView } from "@/components/ui/source-view";
import { PatternGuide } from "@/components/ui/pattern-guide";
import { Tabs } from "@/patterns/tabs/component";
import { guides } from "@/lib/catalog/guides";
import "@/styles/demo.css";
import "@/styles/pattern-detail.css";

export const dynamicParams = false;
export const generateStaticParams = () =>
  patterns.map(({ slug }) => ({ slug }));

export async function generateMetadata({
  params,
}: PageProps<"/patterns/[slug]">): Promise<Metadata> {
  const pattern = findPattern((await params).slug);
  if (!pattern) notFound();
  return {
    ...pageMetadata(
      pattern.titleKo,
      pattern.summary,
      "/patterns/" + pattern.slug,
    ),
    robots: pattern.status === "planned" ? { index: false } : undefined,
  };
}

export default async function PatternPage({
  params,
}: PageProps<"/patterns/[slug]">) {
  const pattern = findPattern((await params).slug);
  if (!pattern) notFound();
  const category = categories.find((item) => item.id === pattern.categoryId)!;
  const sectionUrl =
    pattern.demo?.mode === "static"
      ? `/?kind=static#${category.id}`
      : `/#${category.id}`;
  return (
    <main id="main" className="wrap detail-page">
      <nav aria-label="현재 위치" className="breadcrumbs">
        <Link href="/">패턴 카탈로그</Link>
        <ChevronRight aria-hidden size={14} />
        <Link href={sectionUrl}>{category.label}</Link>
        <ChevronRight aria-hidden size={14} />
        <span aria-current="page">{pattern.titleKo}</span>
      </nav>
      <div className="detail-intro">
        <span className="english-name" lang="en">
          {pattern.titleEn}
        </span>
        <h1>{pattern.titleKo}</h1>
        <p>{pattern.summary}</p>
        {pattern.status === "ready" && (
          <FavoriteButton pattern={pattern} showText />
        )}
      </div>
      {pattern.status === "ready" ? (
        <>
          <Tabs
            key={pattern.slug}
            label="패턴 보기"
            items={[
              {
                id: "preview",
                label: "미리보기",
                content: (
                  <DemoHost
                    slug={pattern.slug}
                    titleKo={pattern.titleKo}
                    demo={pattern.demo}
                  />
                ),
              },
              {
                id: "code",
                label: "코드",
                content: (
                  <SourceView
                    slug={pattern.slug}
                    setup={guides[pattern.slug].setup}
                  />
                ),
              },
            ]}
          />
          <PatternGuide pattern={pattern} guide={guides[pattern.slug]} />
        </>
      ) : (
        <section className="planned-note">
          <h2>데모 준비 중</h2>
          <p>이 패턴의 실행 예제를 준비하고 있습니다.</p>
        </section>
      )}
      <Link className="return-link" href={sectionUrl}>
        <ArrowLeft aria-hidden size={16} />
        목록으로 돌아가기
      </Link>
    </main>
  );
}
