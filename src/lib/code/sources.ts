import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import tsx from "shiki/langs/tsx.mjs";
import css from "shiki/langs/css.mjs";
import light from "shiki/themes/github-light.mjs";
import dark from "shiki/themes/github-dark.mjs";
import type { ReadySlug } from "@/lib/catalog";

const sources = {
  "metric-card": [
    "metric-card/component.tsx",
    "metric-card/demo.tsx",
    "metric-card/metric-card.css",
  ],
  "period-metrics": [
    "period-metrics/component.tsx",
    "period-metrics/demo.tsx",
    "period-metrics/period-metrics.css",
    "period-metrics/booking-stats.ts",
  ],
  "proportion-bar": [
    "proportion-bar/component.tsx",
    "proportion-bar/demo.tsx",
    "proportion-bar/proportion-bar.css",
  ],
  "donut-chart": [
    "donut-chart/component.tsx",
    "donut-chart/demo.tsx",
    "donut-chart/donut-chart.css",
    "donut-chart/donut-geometry.ts",
  ],
  "bullet-chart": [
    "bullet-chart/component.tsx",
    "bullet-chart/demo.tsx",
    "bullet-chart/bullet-chart.css",
  ],
  "ranked-list": [
    "ranked-list/component.tsx",
    "ranked-list/demo.tsx",
    "ranked-list/ranked-list.css",
  ],
  "status-badge": [
    "status-badge/component.tsx",
    "status-badge/demo.tsx",
    "status-badge/status-badge.css",
  ],
  "inline-notice": [
    "inline-notice/component.tsx",
    "inline-notice/demo.tsx",
    "inline-notice/inline-notice.css",
  ],
  "notification-center": [
    "notification-center/component.tsx",
    "notification-center/demo.tsx",
    "notification-center/notification-center.css",
    "use-popup-placement.ts",
  ],
  "step-indicator": [
    "step-indicator/component.tsx",
    "step-indicator/demo.tsx",
    "step-indicator/step-indicator.css",
  ],
  "description-list": [
    "description-list/component.tsx",
    "description-list/demo.tsx",
    "description-list/description-list.css",
  ],
  "activity-timeline": [
    "activity-timeline/component.tsx",
    "activity-timeline/demo.tsx",
    "activity-timeline/activity-timeline.css",
  ],
  "diff-viewer": [
    "diff-viewer/component.tsx",
    "diff-viewer/demo.tsx",
    "diff-viewer/diff-viewer.css",
    "diff-viewer/diff.ts",
  ],
  "invoice-summary": [
    "invoice-summary/component.tsx",
    "invoice-summary/demo.tsx",
    "invoice-summary/invoice-summary.css",
  ],
  "meeting-card": [
    "meeting-card/component.tsx",
    "meeting-card/demo.tsx",
    "meeting-card/meeting-card.css",
  ],
  "daily-agenda": [
    "daily-agenda/component.tsx",
    "daily-agenda/demo.tsx",
    "daily-agenda/daily-agenda.css",
  ],
  "month-calendar": [
    "month-calendar/component.tsx",
    "month-calendar/demo.tsx",
    "month-calendar/month-calendar.css",
    "month-calendar/calendar.ts",
  ],
  "time-slot-picker": [
    "time-slot-picker/component.tsx",
    "time-slot-picker/demo.tsx",
    "time-slot-picker/time-slot-picker.css",
    "time-slot-picker/slot-time.ts",
  ],
  "time-zone-list": [
    "time-zone-list/component.tsx",
    "time-zone-list/demo.tsx",
    "time-zone-list/time-zone-list.css",
  ],
  "usage-gauge": [
    "usage-gauge/component.tsx",
    "usage-gauge/demo.tsx",
    "usage-gauge/usage-gauge.css",
  ],
  "uptime-history": [
    "uptime-history/component.tsx",
    "uptime-history/demo.tsx",
    "uptime-history/uptime-history.css",
  ],
  "deployment-summary": [
    "deployment-summary/component.tsx",
    "deployment-summary/demo.tsx",
    "deployment-summary/deployment-summary.css",
  ],
  "log-viewer": [
    "log-viewer/component.tsx",
    "log-viewer/demo.tsx",
    "log-viewer/log-viewer.css",
    "log-viewer/log-lines.ts",
  ],
  "modal-dialog": ["modal-dialog/component.tsx", "modal-dialog/demo.tsx"],
  drawer: ["drawer/component.tsx", "drawer/demo.tsx"],
  lightbox: [
    "lightbox/component.tsx",
    "lightbox/demo.tsx",
    "lightbox/lightbox.css",
    "lightbox/photos.tsx",
  ],
  "command-palette": [
    "command-palette/component.tsx",
    "command-palette/demo.tsx",
    "command-palette/command-palette.css",
  ],
  "context-menu": [
    "context-menu/component.tsx",
    "context-menu/demo.tsx",
    "context-menu/context-menu.css",
  ],
  "snap-bottom-sheet": [
    "snap-bottom-sheet/component.tsx",
    "snap-bottom-sheet/demo.tsx",
    "snap-bottom-sheet/snap-bottom-sheet.css",
  ],
  "selection-menu": [
    "selection-menu/component.tsx",
    "selection-menu/demo.tsx",
    "use-popup-placement.ts",
    "selection-menu/selection-menu.css",
  ],
  popover: [
    "popover/component.tsx",
    "popover/demo.tsx",
    "use-popup-placement.ts",
  ],
  tooltip: [
    "tooltip/component.tsx",
    "tooltip/demo.tsx",
    "use-popup-placement.ts",
  ],
  tabs: ["tabs/component.tsx", "tabs/demo.tsx"],
  accordion: ["accordion/component.tsx", "accordion/demo.tsx"],
  "read-more": [
    "read-more/component.tsx",
    "read-more/demo.tsx",
    "read-more/read-more.css",
    "read-more/visible-lines.ts",
  ],
  "expandable-table": [
    "expandable-table/component.tsx",
    "expandable-table/demo.tsx",
    "expandable-table/expandable-table.css",
  ],
  "advanced-options": [
    "advanced-options/component.tsx",
    "advanced-options/demo.tsx",
    "advanced-options/advanced-options.css",
    "advanced-options/business-card.ts",
  ],
  carousel: [
    "carousel/component.tsx",
    "carousel/demo.tsx",
    "carousel/carousel.css",
  ],
  select: ["select/component.tsx", "select/demo.tsx"],
  "date-range-picker": [
    "date-range-picker/component.tsx",
    "date-range-picker/demo.tsx",
    "date-range-picker/calendar.ts",
  ],
  combobox: [
    "combobox/component.tsx",
    "combobox/demo.tsx",
    "use-popup-placement.ts",
  ],
  "text-field": ["text-field/component.tsx", "text-field/demo.tsx"],
  "inline-edit": [
    "inline-edit/component.tsx",
    "inline-edit/demo.tsx",
    "inline-edit/inline-edit.css",
  ],
  "username-field": [
    "username-field/component.tsx",
    "username-field/demo.tsx",
    "username-field/username-field.css",
  ],
  "password-field": [
    "password-field/component.tsx",
    "password-field/demo.tsx",
    "password-field/password-field.css",
  ],
  "otp-input": [
    "otp-input/component.tsx",
    "otp-input/demo.tsx",
    "otp-input/otp-input.css",
  ],
  "phone-input": [
    "phone-input/component.tsx",
    "phone-input/demo.tsx",
    "phone-input/phone-input.css",
  ],
  "email-input": [
    "email-input/component.tsx",
    "email-input/demo.tsx",
    "email-input/email-input.css",
    "use-popup-placement.ts",
  ],
  "tag-input": [
    "tag-input/component.tsx",
    "tag-input/demo.tsx",
    "tag-input/tag-input.css",
  ],
  "mention-input": [
    "mention-input/component.tsx",
    "mention-input/demo.tsx",
    "mention-input/mention-input.css",
    "mention-input/mention.ts",
  ],
  "star-rating": [
    "star-rating/component.tsx",
    "star-rating/demo.tsx",
    "star-rating/star-rating.css",
  ],
  "segmented-control": [
    "segmented-control/component.tsx",
    "segmented-control/demo.tsx",
    "segmented-control/segmented-control.css",
  ],
  "amount-input": [
    "amount-input/component.tsx",
    "amount-input/demo.tsx",
    "amount-input/amount-input.css",
  ],
  "form-validation": [
    "form-validation/component.tsx",
    "form-validation/demo.tsx",
  ],
  "multi-step-form": [
    "multi-step-form/component.tsx",
    "multi-step-form/demo.tsx",
    "multi-step-form/multi-step-form.css",
    "multi-step-form/stay-booking.ts",
  ],
  "file-upload": ["file-upload/component.tsx", "file-upload/demo.tsx"],
  "image-cropper": [
    "image-cropper/component.tsx",
    "image-cropper/demo.tsx",
    "image-cropper/image-cropper.css",
    "image-cropper/photos.tsx",
  ],
  "signature-pad": [
    "signature-pad/component.tsx",
    "signature-pad/demo.tsx",
    "signature-pad/signature-pad.css",
    "signature-pad/signature-strokes.ts",
  ],
  toast: ["toast/component.tsx", "toast/demo.tsx"],
  "loading-button": ["loading-button/component.tsx", "loading-button/demo.tsx"],
  "pull-to-refresh": [
    "pull-to-refresh/component.tsx",
    "pull-to-refresh/demo.tsx",
    "pull-to-refresh/pull-to-refresh.css",
  ],
  "hold-to-confirm": [
    "hold-to-confirm/component.tsx",
    "hold-to-confirm/demo.tsx",
    "hold-to-confirm/hold-to-confirm.css",
  ],
  skeleton: ["skeleton/component.tsx", "skeleton/demo.tsx"],
  "empty-state": ["empty-state/component.tsx", "empty-state/demo.tsx"],
  "copy-button": ["copy-button/component.tsx", "copy-button/demo.tsx"],
  pagination: ["pagination/component.tsx", "pagination/demo.tsx"],
  "load-more-list": [
    "load-more-list/component.tsx",
    "load-more-list/demo.tsx",
    "load-more-list/load-more-list.css",
  ],
  breadcrumb: ["breadcrumb/component.tsx", "breadcrumb/demo.tsx"],
  "bottom-navigation": [
    "bottom-navigation/component.tsx",
    "bottom-navigation/demo.tsx",
    "bottom-navigation/bottom-navigation.css",
  ],
  "collapsible-sidebar": [
    "collapsible-sidebar/component.tsx",
    "collapsible-sidebar/demo.tsx",
    "collapsible-sidebar/collapsible-sidebar.css",
  ],
  "tree-view": [
    "tree-view/component.tsx",
    "tree-view/demo.tsx",
    "tree-view/tree-view.css",
  ],
  "table-of-contents": [
    "table-of-contents/component.tsx",
    "table-of-contents/demo.tsx",
    "table-of-contents/table-of-contents.css",
    "table-of-contents/reading-position.ts",
  ],
  "data-table": ["data-table/component.tsx", "data-table/demo.tsx"],
  "reorderable-list": [
    "reorderable-list/component.tsx",
    "reorderable-list/demo.tsx",
    "reorderable-list/reorderable-list.css",
  ],
  "kanban-board": [
    "kanban-board/component.tsx",
    "kanban-board/demo.tsx",
    "kanban-board/kanban-board.css",
    "kanban-board/kanban-move.ts",
  ],
  "image-comparison": [
    "image-comparison/component.tsx",
    "image-comparison/demo.tsx",
  ],
  "line-chart": [
    "line-chart/component.tsx",
    "line-chart/demo.tsx",
    "line-chart/line-chart.css",
  ],
  "bar-chart": [
    "bar-chart/component.tsx",
    "bar-chart/demo.tsx",
    "bar-chart/bar-chart.css",
  ],
  "activity-heatmap": [
    "activity-heatmap/component.tsx",
    "activity-heatmap/demo.tsx",
    "activity-heatmap/activity-heatmap.css",
    "activity-heatmap/heatmap-calendar.ts",
  ],
  "swipe-actions": [
    "swipe-actions/component.tsx",
    "swipe-actions/demo.tsx",
    "swipe-actions/swipe-actions.css",
  ],
  "filter-chips": ["filter-chips/component.tsx", "filter-chips/demo.tsx"],
  "checkbox-group": ["checkbox-group/component.tsx", "checkbox-group/demo.tsx"],
  "radio-group": ["radio-group/component.tsx", "radio-group/demo.tsx"],
  switch: ["switch/component.tsx", "switch/demo.tsx"],
  slider: ["slider/component.tsx", "slider/demo.tsx"],
  "range-slider": [
    "range-slider/component.tsx",
    "range-slider/demo.tsx",
    "range-slider/range-slider.css",
  ],
  "color-picker": [
    "color-picker/component.tsx",
    "color-picker/demo.tsx",
    "color-picker/color-picker.css",
    "color-picker/color.ts",
  ],
  "time-picker": ["time-picker/component.tsx", "time-picker/demo.tsx"],
  "number-stepper": ["number-stepper/component.tsx", "number-stepper/demo.tsx"],
  "progress-bar": ["progress-bar/component.tsx", "progress-bar/demo.tsx"],
} satisfies Record<ReadySlug, [string, string, string?, string?]>;

const highlighter = createHighlighterCore({
  langs: [tsx, css],
  themes: [light, dark],
  engine: createJavaScriptRegexEngine(),
});

export function getSources(slug: ReadySlug) {
  return Promise.all(
    sources[slug].map(async (path) => {
      const [raw, engine] = await Promise.all([
        readFile(join(process.cwd(), "src/patterns", path), "utf8"),
        highlighter,
      ]);
      const html = engine.codeToHtml(raw, {
        lang: path.endsWith(".css") ? "css" : "tsx",
        themes: { light: "github-light", dark: "github-dark" },
      });
      return { path: `src/patterns/${path}`, raw, html };
    }),
  );
}
