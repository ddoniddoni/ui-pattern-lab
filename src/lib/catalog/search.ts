import type { PatternMeta } from "./types";

const normalize = (value: string) =>
  value.normalize("NFC").trim().toLowerCase();
const compact = (value: string) => normalize(value).replace(/[\s_-]+/gu, "");

function queryParts(query: string) {
  return [
    ...new Set(
      [compact(query), ...normalize(query).split(/\s+/u).map(compact)].filter(
        Boolean,
      ),
    ),
  ];
}

function fieldRank(
  names: string[],
  aliases: string[],
  descriptions: string[],
  term: string,
) {
  if (names.includes(term)) return 0;
  if (names.some((name) => name.startsWith(term))) return 1;
  if (aliases.includes(term)) return 2;
  if (names.some((name) => name.includes(term))) return 3;
  if (aliases.some((alias) => alias.includes(term))) return 4;
  if (descriptions.some((text) => text.includes(term))) return 5;
  return Infinity;
}

export function searchPatterns<T extends PatternMeta>(
  patterns: readonly T[],
  query: string,
): T[] {
  if (!normalize(query)) return [...patterns];
  const phrase = compact(query);
  if (!phrase) return [];
  const words = [
    ...new Set(normalize(query).split(/\s+/u).map(compact).filter(Boolean)),
  ];
  return patterns
    .flatMap((pattern) => {
      const names = [pattern.titleKo, pattern.titleEn].map(compact);
      const aliases = pattern.aliases.map(compact);
      const details = [pattern.summary, ...pattern.tags].map(compact);
      const rank = (term: string) => fieldRank(names, aliases, details, term);
      const whole = rank(phrase);
      const ranks = words.map(rank);
      const priority = Math.min(
        whole,
        ranks.reduce((worst, score) => Math.max(worst, score), 0),
      );
      if (!Number.isFinite(priority)) return [];
      return [
        {
          pattern,
          priority,
          whole,
          total: ranks.reduce((sum, value) => sum + value, 0),
        },
      ];
    })
    .sort(
      (a, b) =>
        a.priority - b.priority || a.whole - b.whole || a.total - b.total,
    )
    .map((result) => result.pattern);
}

// Map compact matches back onto the displayed text, including its original separators.
export function highlightParts(value: string, query: string) {
  const text = value.normalize("NFC");
  const terms = queryParts(query);
  if (!terms.length) return [{ text, matched: false }];
  let folded = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let offset = 0;
  for (const char of text) {
    const piece = compact(char);
    for (let i = 0; i < piece.length; i++) {
      starts.push(offset);
      ends.push(offset + char.length);
    }
    folded += piece;
    offset += char.length;
  }
  const ranges: { start: number; end: number }[] = [];
  for (const term of terms) {
    for (
      let at = folded.indexOf(term);
      at !== -1;
      at = folded.indexOf(term, at + 1)
    ) {
      ranges.push({ start: starts[at], end: ends[at + term.length - 1] });
    }
  }
  const merged: typeof ranges = [];
  for (const range of ranges.sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && range.start <= last.end)
      last.end = Math.max(last.end, range.end);
    else merged.push(range);
  }
  const parts: { text: string; matched: boolean }[] = [];
  let cursor = 0;
  for (const { start, end } of merged) {
    if (cursor < start)
      parts.push({ text: text.slice(cursor, start), matched: false });
    parts.push({ text: text.slice(start, end), matched: true });
    cursor = end;
  }
  if (cursor < text.length)
    parts.push({ text: text.slice(cursor), matched: false });
  return parts;
}
