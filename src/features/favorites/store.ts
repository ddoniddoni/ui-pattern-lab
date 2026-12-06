import type { ReadySlug } from "@/lib/catalog";
import {
  FAVORITES_KEY,
  parseFavorites,
  serializeFavorites,
  type StorageIssue,
} from "./storage";

type Snapshot = {
  slugs: readonly ReadySlug[];
  hydrated: boolean;
  issue: StorageIssue | null;
};
const initial: Snapshot = { slugs: [], hydrated: false, issue: null };

export function createFavoritesStore() {
  let snapshot = initial;
  const listeners = new Set<() => void>();
  const pending = new Map<ReadySlug, boolean>();

  function publish(slugs: readonly ReadySlug[], issue: StorageIssue | null) {
    snapshot = { slugs, issue, hydrated: true };
    for (const listener of listeners) listener();
  }

  function reconcile(write: boolean) {
    let base = snapshot.slugs;
    let issue: StorageIssue | null = null;
    try {
      const parsed = parseFavorites(window.localStorage.getItem(FAVORITES_KEY));
      base = parsed.slugs;
      issue = parsed.issue;
    } catch {
      issue = "read";
    }
    const merged = new Set(base);
    for (const [slug, wanted] of pending) {
      if (wanted) merged.add(slug);
      else merged.delete(slug);
    }
    const slugs = [...merged];
    if (write && pending.size && issue !== "read" && issue !== "unsupported") {
      try {
        window.localStorage.setItem(FAVORITES_KEY, serializeFavorites(slugs));
        pending.clear();
        issue = null;
      } catch {
        issue = "write";
      }
    } else if (pending.size && !issue && snapshot.issue === "write") {
      issue = "write";
    }
    publish(slugs, issue);
  }
  function persist() {
    // Re-read inside the lock so saves from two tabs keep both users' changes.
    if (navigator.locks) {
      void navigator.locks
        .request(FAVORITES_KEY, () => reconcile(true))
        .catch(() => reconcile(true));
    } else reconcile(true);
  }

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => initial,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    connect() {
      reconcile(false);
      function sync(event: StorageEvent) {
        if (event.key === FAVORITES_KEY || event.key === null) reconcile(false);
      }
      function finishPendingWrite() {
        // A new document can replace this one before the Web Locks callback runs.
        if (pending.size) reconcile(true);
      }
      function restore(event: PageTransitionEvent) {
        if (event.persisted) reconcile(false);
      }
      window.addEventListener("storage", sync);
      window.addEventListener("pagehide", finishPendingWrite);
      window.addEventListener("pageshow", restore);
      return () => {
        window.removeEventListener("storage", sync);
        window.removeEventListener("pagehide", finishPendingWrite);
        window.removeEventListener("pageshow", restore);
      };
    },
    toggle(slug: ReadySlug) {
      if (!snapshot.hydrated) return;
      pending.set(slug, !snapshot.slugs.includes(slug));
      reconcile(false);
      persist();
    },
    retry() {
      if (pending.size) persist();
      else reconcile(false);
    },
  };
}
