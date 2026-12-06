"use client";

import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { ReadySlug } from "@/lib/catalog";
import { demoLoaders } from "@/lib/demos/registry";
import { useHydrated } from "./use-hydrated";
import { DemoThemePicker, type DemoTheme } from "./demo-theme";

export function DemoFailure({ retry }: { retry: () => void }) {
  return (
    <div className="demo-failure">
      <p role="alert">데모를 불러오지 못했습니다.</p>
      <button type="button" className="action-button" onClick={retry}>
        다시 시도
      </button>
    </div>
  );
}

class DemoBoundary extends Component<
  { children: ReactNode; retry: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <DemoFailure retry={this.props.retry} />
    ) : (
      this.props.children
    );
  }
}

const pending = (
  <p role="status" className="demo-pending">
    데모를 불러오는 중…
  </p>
);

function LazyDemo({ slug }: { slug: ReadySlug }) {
  const hydrated = useHydrated();
  // A retry needs a fresh lazy instance because React caches rejected imports.
  const [Demo] = useState(() => lazy(demoLoaders[slug]));
  // Before hydration a form would submit natively and buttons would ignore input.
  if (!hydrated) return pending;
  return (
    <Suspense fallback={pending}>
      <Demo />
    </Suspense>
  );
}

export function DemoRunner({ slug }: { slug: ReadySlug }) {
  const [attempt, setAttempt] = useState(0);
  return (
    <DemoBoundary key={slug + attempt} retry={() => setAttempt((n) => n + 1)}>
      <LazyDemo slug={slug} />
    </DemoBoundary>
  );
}

const colorPreference = "(prefers-color-scheme: dark)";

function subscribePreference(update: () => void) {
  const media = window.matchMedia(colorPreference);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function prefersDark() {
  return window.matchMedia(colorPreference).matches;
}

function requestedTheme() {
  if (typeof window === "undefined") return null;
  const value = new URLSearchParams(location.search).get("theme");
  return value === "dark" || value === "light" ? value : null;
}

export function DemoDocument({
  slug,
  title,
}: {
  slug: ReadySlug;
  title: string;
}) {
  const hydrated = useHydrated();
  const embedded = hydrated && window.parent !== window;
  const dark = useSyncExternalStore(
    subscribePreference,
    prefersDark,
    () => false,
  );
  const [choice, setChoice] = useState<DemoTheme | null>(requestedTheme);
  const theme = choice ?? (dark ? "dark" : "light");

  function choose(next: DemoTheme) {
    setChoice(next);
    const url = new URL(location.href);
    url.searchParams.set("theme", next);
    history.replaceState(history.state, "", url);
  }

  useEffect(() => {
    if (!embedded) {
      const restore = () => setChoice(requestedTheme());
      window.addEventListener("popstate", restore);
      return () => window.removeEventListener("popstate", restore);
    }
    function announce() {
      window.parent.postMessage(
        { type: "ui-pattern-lab:demo-ready", path: location.pathname },
        window.location.origin,
      );
    }
    function check(event: MessageEvent) {
      if (
        event.source !== window.parent ||
        event.origin !== window.location.origin
      )
        return;
      if (event.data === "ui-pattern-lab:demo-check") announce();
      if (
        event.data?.type === "ui-pattern-lab:demo-theme" &&
        (event.data.theme === "light" || event.data.theme === "dark")
      )
        setChoice(event.data.theme);
    }
    window.addEventListener("message", check);
    announce();
    return () => window.removeEventListener("message", check);
  }, [embedded]);
  return (
    <main
      className="demo-root demo-document"
      data-demo-theme={hydrated ? theme : undefined}
    >
      {hydrated && !embedded ? (
        <div className="demo-toolbar">
          <h1>
            {title}
            <span className="sr-only"> 독립 데모</span>
          </h1>
          <DemoThemePicker theme={theme} onChange={choose} />
        </div>
      ) : (
        <h1 className="sr-only">{title} 독립 데모</h1>
      )}
      <DemoRunner slug={slug} />
    </main>
  );
}
