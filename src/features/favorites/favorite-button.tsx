"use client";
import { Bookmark } from "lucide-react";
import type { ReadyPattern } from "@/lib/catalog";
import { useFavorites } from "./provider";

export function FavoriteButton({
  pattern,
  showText = false,
}: {
  pattern: Pick<ReadyPattern, "slug" | "titleKo">;
  showText?: boolean;
}) {
  const { slugs, hydrated, toggle } = useFavorites();
  const saved = slugs.includes(pattern.slug);
  return (
    <button
      type="button"
      className={showText ? "favorite-button labeled" : "favorite-button"}
      disabled={!hydrated}
      aria-label={pattern.titleKo + " 즐겨찾기"}
      aria-pressed={saved}
      title={saved ? "즐겨찾기 해제" : "즐겨찾기 저장"}
      onClick={() => toggle(pattern.slug)}
    >
      <Bookmark aria-hidden size={18} fill={saved ? "currentColor" : "none"} />
      {showText && (saved ? "즐겨찾기 해제" : "즐겨찾기 저장")}
    </button>
  );
}
