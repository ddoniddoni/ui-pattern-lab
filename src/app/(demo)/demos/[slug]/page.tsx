import { notFound } from "next/navigation";
import { DemoDocument } from "@/components/ui/demo-runner";
import { readyPatterns } from "@/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = () =>
  readyPatterns.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: PageProps<"/demos/[slug]">) {
  const { slug } = await params;
  const pattern = readyPatterns.find((item) => item.slug === slug);
  if (!pattern) notFound();
  return { title: pattern.titleKo + " 독립 데모" };
}

export default async function DemoPage({ params }: PageProps<"/demos/[slug]">) {
  const { slug } = await params;
  const pattern = readyPatterns.find((item) => item.slug === slug);
  if (!pattern) notFound();
  return <DemoDocument slug={pattern.slug} title={pattern.titleKo} />;
}
