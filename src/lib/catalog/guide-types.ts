import type { PatternSlug } from "./index";

export type PatternGuide = {
  steps: string;
  use: readonly string[];
  avoid: string;
  accessibility: readonly string[];
  alternative: { slug: PatternSlug; reason: string };
  setup: string;
};
