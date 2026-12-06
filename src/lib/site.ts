import "server-only";
import type { Metadata } from "next";
// Vercel selects the production domain even when the build is a preview.
const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const origin = URL.parse(
  process.env.SITE_URL ||
    (productionDomain
      ? `https://${productionDomain}`
      : "http://127.0.0.1:3000"),
);
if (!origin || !["https:", "http:"].includes(origin.protocol))
  throw new Error("SITE_URL에는 HTTP 또는 HTTPS 주소가 필요합니다.");
export const siteUrl = origin.origin;
export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const url = new URL(path, siteUrl).href;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: "UI Pattern Lab",
      title,
      description,
      url,
    },
    twitter: { card: "summary", title, description },
  };
}
