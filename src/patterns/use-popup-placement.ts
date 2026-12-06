"use client";

import { useLayoutEffect, useRef } from "react";

// The popup's positioned parent is the anchor. It stays in the same theme
// and follows the anchor while scrolling, even before the next JS update.
export function usePopupPlacement<T extends HTMLElement>(
  open: boolean,
  preferredHeight?: number,
) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const popup = ref.current;
    const anchor = popup?.parentElement;
    if (!open || !popup || !anchor) return;

    const viewport = window.visualViewport;
    const gap = 8;
    const edge = 8;
    const place = () => {
      const { top, bottom, right } = anchor.getBoundingClientRect();
      const start = viewport?.offsetTop ?? 0;
      const end = start + (viewport?.height ?? window.innerHeight);
      const above = top - start - gap - edge;
      const below = end - bottom - gap - edge;
      // Keep the same side while the user narrows a list of suggestions.
      const target =
        preferredHeight ??
        popup.scrollHeight + popup.offsetHeight - popup.clientHeight;
      const up = below < target && above > below;
      const available = Math.max(0, Math.floor(up ? above : below));
      popup.dataset.side = up ? "top" : "bottom";
      popup.style.setProperty(
        "--anchor-right",
        right - (viewport?.offsetLeft ?? 0) + "px",
      );
      popup.style.maxHeight =
        Math.min(available, preferredHeight ?? Infinity) + "px";
      popup.style.visibility = top >= end || bottom <= start ? "hidden" : "";
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(anchor);
    observer.observe(popup);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    viewport?.addEventListener("scroll", place);
    viewport?.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      viewport?.removeEventListener("scroll", place);
      viewport?.removeEventListener("resize", place);
    };
  }, [open, preferredHeight]);
  return ref;
}
