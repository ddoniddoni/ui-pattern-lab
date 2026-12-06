"use client";
import dynamic from "next/dynamic";
import { Suspense, useEffect, useRef, useState } from "react";
import type { PatternSlug } from "@/lib/catalog";

const scenes = {
  "modal-dialog": dynamic(() => import("@/patterns/modal-dialog/thumbnail")),
  drawer: dynamic(() => import("@/patterns/drawer/thumbnail")),
  "snap-bottom-sheet": dynamic(
    () => import("@/patterns/snap-bottom-sheet/thumbnail"),
  ),
  popover: dynamic(() => import("@/patterns/popover/thumbnail")),
  "selection-menu": dynamic(
    () => import("@/patterns/selection-menu/thumbnail"),
  ),
  tooltip: dynamic(() => import("@/patterns/tooltip/thumbnail")),
  tabs: dynamic(() => import("@/patterns/tabs/thumbnail")),
  accordion: dynamic(() => import("@/patterns/accordion/thumbnail")),
  select: dynamic(() => import("@/patterns/select/thumbnail")),
  combobox: dynamic(() => import("@/patterns/combobox/thumbnail")),
  "date-range-picker": dynamic(
    () => import("@/patterns/date-range-picker/thumbnail"),
  ),
  "text-field": dynamic(() => import("@/patterns/text-field/thumbnail")),
  "amount-input": dynamic(() => import("@/patterns/amount-input/thumbnail")),
  "form-validation": dynamic(
    () => import("@/patterns/form-validation/thumbnail"),
  ),
  "file-upload": dynamic(() => import("@/patterns/file-upload/thumbnail")),
  toast: dynamic(() => import("@/patterns/toast/thumbnail")),
  "loading-button": dynamic(
    () => import("@/patterns/loading-button/thumbnail"),
  ),
  "pull-to-refresh": dynamic(
    () => import("@/patterns/pull-to-refresh/thumbnail"),
  ),
  "hold-to-confirm": dynamic(
    () => import("@/patterns/hold-to-confirm/thumbnail"),
  ),
  skeleton: dynamic(() => import("@/patterns/skeleton/thumbnail")),
  "empty-state": dynamic(() => import("@/patterns/empty-state/thumbnail")),
  "copy-button": dynamic(() => import("@/patterns/copy-button/thumbnail")),
  pagination: dynamic(() => import("@/patterns/pagination/thumbnail")),
  breadcrumb: dynamic(() => import("@/patterns/breadcrumb/thumbnail")),
  "data-table": dynamic(() => import("@/patterns/data-table/thumbnail")),
  "reorderable-list": dynamic(
    () => import("@/patterns/reorderable-list/thumbnail"),
  ),
  "image-comparison": dynamic(
    () => import("@/patterns/image-comparison/thumbnail"),
  ),
  "swipe-actions": dynamic(() => import("@/patterns/swipe-actions/thumbnail")),
  "filter-chips": dynamic(() => import("@/patterns/filter-chips/thumbnail")),
  "checkbox-group": dynamic(
    () => import("@/patterns/checkbox-group/thumbnail"),
  ),
  "radio-group": dynamic(() => import("@/patterns/radio-group/thumbnail")),
  switch: dynamic(() => import("@/patterns/switch/thumbnail")),
  slider: dynamic(() => import("@/patterns/slider/thumbnail")),
  "time-picker": dynamic(() => import("@/patterns/time-picker/thumbnail")),
  "number-stepper": dynamic(
    () => import("@/patterns/number-stepper/thumbnail"),
  ),
  "progress-bar": dynamic(() => import("@/patterns/progress-bar/thumbnail")),
};

export function Thumbnail({ slug }: { slug: PatternSlug }) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const Scene = scenes[slug];
  return (
    <div ref={frame} className={`thumbnail scene-${slug}`} aria-hidden="true">
      {near && (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      )}
    </div>
  );
}
