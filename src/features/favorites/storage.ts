import { readyPatterns, type ReadySlug } from "@/lib/catalog";

export const FAVORITES_KEY = "ui-pattern-lab:favorites";
const readySlugs = new Set<string>(
  readyPatterns.map((pattern) => pattern.slug),
);

export type StorageIssue = "invalid" | "unsupported" | "read" | "write";
type Parsed = { slugs: ReadySlug[]; issue: StorageIssue | null };

export function parseFavorites(raw: string | null): Parsed {
  if (raw === null) return { slugs: [], issue: null };
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("version" in value))
      return { slugs: [], issue: "invalid" };
    if (value.version !== 1) return { slugs: [], issue: "unsupported" };
    if (
      !("slugs" in value) ||
      !Array.isArray(value.slugs) ||
      !value.slugs.every((slug) => typeof slug === "string")
    )
      return { slugs: [], issue: "invalid" };
    const slugs = value.slugs.filter((slug): slug is ReadySlug =>
      readySlugs.has(slug),
    );
    return { slugs: [...new Set(slugs)], issue: null };
  } catch {
    return { slugs: [], issue: "invalid" };
  }
}

export function serializeFavorites(slugs: readonly ReadySlug[]) {
  return JSON.stringify({ version: 1, slugs });
}
