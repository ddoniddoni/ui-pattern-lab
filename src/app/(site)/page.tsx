import { ComparisonLinks } from "@/components/ui/comparison-links";
import { pageMetadata } from "@/lib/site";
import { Suspense } from "react";
import { Catalog, CatalogFromUrl } from "@/features/catalog/catalog";

export const metadata = pageMetadata(
  "패턴 카탈로그",
  "한국어로 UI 패턴을 검색하고 데모와 비교 가이드에서 쓰임을 확인하세요.",
  "/",
);
export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <Catalog restoring>
          <ComparisonLinks />
        </Catalog>
      }
    >
      <CatalogFromUrl>
        <ComparisonLinks />
      </CatalogFromUrl>
    </Suspense>
  );
}
