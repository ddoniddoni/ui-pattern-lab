"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ExternalLink, RotateCcw } from "lucide-react";
import { useTheme } from "next-themes";
import type { ReadyPattern } from "@/lib/catalog";
import { DemoFailure, DemoRunner } from "./demo-runner";
import { DemoThemePicker, type DemoTheme } from "./demo-theme";
import { useHydrated } from "./use-hydrated";

// Next's dev server refuses JS chunks requested by an opaque origin.
const sandbox =
  process.env.NODE_ENV === "development" ? undefined : "allow-scripts";

function Frame({
  src,
  name,
  theme,
  retry,
}: {
  src: string;
  name: string;
  theme: DemoTheme;
  retry: () => void;
}) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const element = frame.current;
    if (!element || state !== "loading") return;
    const expectedOrigin = sandbox ? "null" : window.location.origin;
    function ready(event: MessageEvent) {
      if (
        event.source === element?.contentWindow &&
        event.origin === expectedOrigin &&
        event.data?.type === "ui-pattern-lab:demo-ready" &&
        event.data.path === src
      )
        setState("ready");
    }

    // A cached frame may have announced readiness before parent hydration.
    window.addEventListener("message", ready);
    // Opaque origins need "*" for both the probe and the theme preference.
    element.contentWindow?.postMessage(
      "ui-pattern-lab:demo-check",
      sandbox ? "*" : expectedOrigin,
    );

    // A failed HTTP response can also fire load. Only time out visible demos.
    let timeout: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timeout);
      if (entry.isIntersecting)
        timeout = window.setTimeout(() => setState("failed"), 10000);
    });
    observer.observe(element);
    return () => {
      window.removeEventListener("message", ready);
      window.clearTimeout(timeout);
      observer.disconnect();
    };
  }, [src, state]);
  useEffect(() => {
    if (state !== "ready") return;
    // Keep the same document and its current interaction state when switching.
    frame.current?.contentWindow?.postMessage(
      { type: "ui-pattern-lab:demo-theme", theme },
      sandbox ? "*" : window.location.origin,
    );
  }, [state, theme]);
  if (state === "failed") return <DemoFailure retry={retry} />;
  return (
    <>
      {state === "loading" && (
        <p role="status" className="frame-loading">
          데모를 불러오는 중…
        </p>
      )}
      <iframe
        ref={frame}
        title={name + " 실행 데모"}
        src={src}
        sandbox={sandbox}
        loading="lazy"
        onError={() => setState("failed")}
      />
    </>
  );
}

export function DemoHost({
  slug,
  titleKo,
  demo,
}: Pick<ReadyPattern, "slug" | "titleKo" | "demo">) {
  const headingId = useId();
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated();
  const [choice, setChoice] = useState<DemoTheme | null>(null);
  const theme =
    choice ?? (hydrated && resolvedTheme === "dark" ? "dark" : "light");
  const [generation, setGeneration] = useState(0);
  const reset = () => setGeneration((n) => n + 1);
  const src = `/demos/${slug}`;
  const isStatic = demo.mode === "static";
  return (
    <section className="demo-box" aria-labelledby={headingId}>
      <div className="demo-toolbar">
        <h2 id={headingId}>{isStatic ? "정적 예제" : "실행 데모"}</h2>
        <DemoThemePicker theme={theme} onChange={setChoice} />
        {!isStatic && (
          <button
            type="button"
            className="demo-reset"
            onClick={reset}
            aria-label="초기화"
            title="초기화"
          >
            <RotateCcw aria-hidden size={15} />
            <span>초기화</span>
          </button>
        )}
      </div>
      <div
        className="demo-root demo-viewport"
        data-demo-theme={theme}
        style={
          demo.mode === "frame"
            ? { height: demo.minHeight }
            : { minHeight: demo.minHeight }
        }
      >
        {demo.mode === "frame" ? (
          <Frame
            key={slug + generation}
            src={src}
            name={titleKo}
            theme={theme}
            retry={reset}
          />
        ) : (
          <DemoRunner key={generation} slug={slug} />
        )}
      </div>
      <div className="demo-foot">
        <a href={src + "?theme=" + theme} target="_blank" rel="noreferrer">
          {isStatic ? "새 창에서 보기" : "독립 데모 열기"}{" "}
          <ExternalLink aria-hidden size={14} />
          <span className="sr-only"> (새 창)</span>
        </a>
      </div>
    </section>
  );
}
