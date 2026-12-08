"use client";
import dynamic from "next/dynamic";
import { Suspense, useEffect, useRef, useState } from "react";
import type { PatternSlug } from "@/lib/catalog";

const scenes = {
  "metric-card": dynamic(() => import("@/patterns/metric-card/thumbnail")),
  "period-metrics": dynamic(
    () => import("@/patterns/period-metrics/thumbnail"),
  ),
  "proportion-bar": dynamic(
    () => import("@/patterns/proportion-bar/thumbnail"),
  ),
  "donut-chart": dynamic(() => import("@/patterns/donut-chart/thumbnail")),
  "bullet-chart": dynamic(() => import("@/patterns/bullet-chart/thumbnail")),
  "ranked-list": dynamic(() => import("@/patterns/ranked-list/thumbnail")),
  "status-badge": dynamic(() => import("@/patterns/status-badge/thumbnail")),
  "inline-notice": dynamic(() => import("@/patterns/inline-notice/thumbnail")),
  "notification-center": dynamic(
    () => import("@/patterns/notification-center/thumbnail"),
  ),
  "step-indicator": dynamic(
    () => import("@/patterns/step-indicator/thumbnail"),
  ),
  "description-list": dynamic(
    () => import("@/patterns/description-list/thumbnail"),
  ),
  "activity-timeline": dynamic(
    () => import("@/patterns/activity-timeline/thumbnail"),
  ),
  "diff-viewer": dynamic(() => import("@/patterns/diff-viewer/thumbnail")),
  "invoice-summary": dynamic(
    () => import("@/patterns/invoice-summary/thumbnail"),
  ),
  "meeting-card": dynamic(() => import("@/patterns/meeting-card/thumbnail")),
  "daily-agenda": dynamic(() => import("@/patterns/daily-agenda/thumbnail")),
  "month-calendar": dynamic(
    () => import("@/patterns/month-calendar/thumbnail"),
  ),
  "time-slot-picker": dynamic(
    () => import("@/patterns/time-slot-picker/thumbnail"),
  ),
  "time-zone-list": dynamic(
    () => import("@/patterns/time-zone-list/thumbnail"),
  ),
  "usage-gauge": dynamic(() => import("@/patterns/usage-gauge/thumbnail")),
  "uptime-history": dynamic(
    () => import("@/patterns/uptime-history/thumbnail"),
  ),
  "deployment-summary": dynamic(
    () => import("@/patterns/deployment-summary/thumbnail"),
  ),
  "log-viewer": dynamic(() => import("@/patterns/log-viewer/thumbnail")),
  "modal-dialog": dynamic(() => import("@/patterns/modal-dialog/thumbnail")),
  drawer: dynamic(() => import("@/patterns/drawer/thumbnail")),
  lightbox: dynamic(() => import("@/patterns/lightbox/thumbnail")),
  "command-palette": dynamic(
    () => import("@/patterns/command-palette/thumbnail"),
  ),
  "context-menu": dynamic(() => import("@/patterns/context-menu/thumbnail")),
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
  "read-more": dynamic(() => import("@/patterns/read-more/thumbnail")),
  "expandable-table": dynamic(
    () => import("@/patterns/expandable-table/thumbnail"),
  ),
  "advanced-options": dynamic(
    () => import("@/patterns/advanced-options/thumbnail"),
  ),
  carousel: dynamic(() => import("@/patterns/carousel/thumbnail")),
  select: dynamic(() => import("@/patterns/select/thumbnail")),
  combobox: dynamic(() => import("@/patterns/combobox/thumbnail")),
  "date-range-picker": dynamic(
    () => import("@/patterns/date-range-picker/thumbnail"),
  ),
  "text-field": dynamic(() => import("@/patterns/text-field/thumbnail")),
  "inline-edit": dynamic(() => import("@/patterns/inline-edit/thumbnail")),
  "username-field": dynamic(
    () => import("@/patterns/username-field/thumbnail"),
  ),
  "password-field": dynamic(
    () => import("@/patterns/password-field/thumbnail"),
  ),
  "otp-input": dynamic(() => import("@/patterns/otp-input/thumbnail")),
  "phone-input": dynamic(() => import("@/patterns/phone-input/thumbnail")),
  "email-input": dynamic(() => import("@/patterns/email-input/thumbnail")),
  "tag-input": dynamic(() => import("@/patterns/tag-input/thumbnail")),
  "mention-input": dynamic(() => import("@/patterns/mention-input/thumbnail")),
  "star-rating": dynamic(() => import("@/patterns/star-rating/thumbnail")),
  "segmented-control": dynamic(
    () => import("@/patterns/segmented-control/thumbnail"),
  ),
  "amount-input": dynamic(() => import("@/patterns/amount-input/thumbnail")),
  "form-validation": dynamic(
    () => import("@/patterns/form-validation/thumbnail"),
  ),
  "multi-step-form": dynamic(
    () => import("@/patterns/multi-step-form/thumbnail"),
  ),
  "file-upload": dynamic(() => import("@/patterns/file-upload/thumbnail")),
  "image-cropper": dynamic(() => import("@/patterns/image-cropper/thumbnail")),
  "signature-pad": dynamic(() => import("@/patterns/signature-pad/thumbnail")),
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
  "load-more-list": dynamic(
    () => import("@/patterns/load-more-list/thumbnail"),
  ),
  breadcrumb: dynamic(() => import("@/patterns/breadcrumb/thumbnail")),
  "bottom-navigation": dynamic(
    () => import("@/patterns/bottom-navigation/thumbnail"),
  ),
  "collapsible-sidebar": dynamic(
    () => import("@/patterns/collapsible-sidebar/thumbnail"),
  ),
  "tree-view": dynamic(() => import("@/patterns/tree-view/thumbnail")),
  "table-of-contents": dynamic(
    () => import("@/patterns/table-of-contents/thumbnail"),
  ),
  "data-table": dynamic(() => import("@/patterns/data-table/thumbnail")),
  "reorderable-list": dynamic(
    () => import("@/patterns/reorderable-list/thumbnail"),
  ),
  "kanban-board": dynamic(() => import("@/patterns/kanban-board/thumbnail")),
  "image-comparison": dynamic(
    () => import("@/patterns/image-comparison/thumbnail"),
  ),
  "line-chart": dynamic(() => import("@/patterns/line-chart/thumbnail")),
  "bar-chart": dynamic(() => import("@/patterns/bar-chart/thumbnail")),
  "activity-heatmap": dynamic(
    () => import("@/patterns/activity-heatmap/thumbnail"),
  ),
  "swipe-actions": dynamic(() => import("@/patterns/swipe-actions/thumbnail")),
  "filter-chips": dynamic(() => import("@/patterns/filter-chips/thumbnail")),
  "checkbox-group": dynamic(
    () => import("@/patterns/checkbox-group/thumbnail"),
  ),
  "radio-group": dynamic(() => import("@/patterns/radio-group/thumbnail")),
  switch: dynamic(() => import("@/patterns/switch/thumbnail")),
  slider: dynamic(() => import("@/patterns/slider/thumbnail")),
  "range-slider": dynamic(() => import("@/patterns/range-slider/thumbnail")),
  "color-picker": dynamic(() => import("@/patterns/color-picker/thumbnail")),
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
