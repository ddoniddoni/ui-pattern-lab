"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { groupsByKind, type PatternKind } from "@/lib/catalog";
import type { CategoryId } from "@/lib/catalog/types";

export type CategoryFilter = CategoryId | "catalog";
export function readFilters(params: URLSearchParams) {
  const query = (params.get("q") ?? "").trim().normalize("NFC");
  const value = params.get("kind");
  const kind: PatternKind =
    value === "static" || value === "interactive" ? value : "all";
  const category: CategoryFilter =
    groupsByKind[kind].find((item) => item.id === params.get("category"))?.id ??
    "catalog";
  return { query, category, kind };
}

function writeFilters(
  query: string,
  category: CategoryFilter,
  kind: PatternKind,
  mode: "push" | "replace",
) {
  const url = new URL(window.location.href);
  const q = query.trim().normalize("NFC");
  if (q) url.searchParams.set("q", q);
  else url.searchParams.delete("q");
  if (category === "catalog") url.searchParams.delete("category");
  else url.searchParams.set("category", category);
  if (kind === "all") url.searchParams.delete("kind");
  else url.searchParams.set("kind", kind);
  if (url.search !== location.search) url.hash = "";
  if (url.href === window.location.href) return;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

export function useCatalogQuery(
  committed: string,
  input: RefObject<HTMLInputElement | null>,
) {
  const [draft, setDraft] = useState({
    value: committed,
    seen: committed,
    expected: null as string | null,
  });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const composing = useRef(false);

  // Keep newer keystrokes when our own debounced write is acknowledged by the router.
  if (draft.seen !== committed) {
    setDraft({
      value: draft.expected === committed ? draft.value : committed,
      seen: committed,
      expected: null,
    });
  }

  function commit(value: string) {
    if (composing.current) return;
    clearTimeout(timer.current);
    const q = value.trim().normalize("NFC");
    const current = readFilters(new URLSearchParams(location.search));
    setDraft((previous) => ({ ...previous, expected: q }));
    writeFilters(q, current.category, current.kind, "replace");
  }

  function edit(value: string) {
    setDraft((previous) => ({ ...previous, value }));
    clearTimeout(timer.current);
    if (!composing.current)
      timer.current = setTimeout(() => commit(value), 200);
  }

  function choose(next: CategoryFilter) {
    commit(draft.value);
    const { kind } = readFilters(new URLSearchParams(location.search));
    writeFilters(draft.value, next, kind, "push");
  }

  function chooseKind(next: PatternKind) {
    commit(draft.value);
    writeFilters(draft.value, "catalog", next, "push");
  }

  useEffect(() => {
    function restore() {
      clearTimeout(timer.current);
      composing.current = false;
      const { query } = readFilters(new URLSearchParams(location.search));
      setDraft({ value: query, seen: query, expected: null });
    }
    function shortcut(event: KeyboardEvent) {
      const target = event.target;
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing ||
        input.current?.disabled ||
        composing.current ||
        (target instanceof HTMLElement &&
          (target.isContentEditable ||
            target.closest("input,textarea,select,[role=textbox]")))
      )
        return;
      event.preventDefault();
      input.current?.focus();
    }
    window.addEventListener("popstate", restore);
    window.addEventListener("keydown", shortcut);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("keydown", shortcut);
    };
  }, [input]);

  return {
    value: draft.value,
    edit,
    commit,
    choose,
    chooseKind,
    startComposition() {
      composing.current = true;
      clearTimeout(timer.current);
    },
    endComposition(value: string) {
      composing.current = false;
      edit(value);
    },
  };
}
