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
  "modal-dialog": ["modal-dialog/component.tsx", "modal-dialog/demo.tsx"],
  drawer: ["drawer/component.tsx", "drawer/demo.tsx"],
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
  "amount-input": [
    "amount-input/component.tsx",
    "amount-input/demo.tsx",
    "amount-input/amount-input.css",
  ],
  "form-validation": [
    "form-validation/component.tsx",
    "form-validation/demo.tsx",
  ],
  "file-upload": ["file-upload/component.tsx", "file-upload/demo.tsx"],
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
  breadcrumb: ["breadcrumb/component.tsx", "breadcrumb/demo.tsx"],
  "data-table": ["data-table/component.tsx", "data-table/demo.tsx"],
  "reorderable-list": [
    "reorderable-list/component.tsx",
    "reorderable-list/demo.tsx",
    "reorderable-list/reorderable-list.css",
  ],
  "image-comparison": [
    "image-comparison/component.tsx",
    "image-comparison/demo.tsx",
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
