export type CategoryId =
  "overlay" | "disclosure" | "input" | "feedback" | "navigation" | "data";

export type PatternMeta = {
  slug: string;
  status: "ready" | "planned";
  titleKo: string;
  titleEn: string;
  summary: string;
  categoryId: CategoryId;
  aliases: readonly string[];
  tags: readonly string[];
  demo?: { mode: "inline" | "frame"; minHeight: number };
};
