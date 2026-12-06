"use client";
import {
  useId,
  useState,
  useEffect,
  type ReactElement,
  cloneElement,
} from "react";
import { usePopupPlacement } from "../use-popup-placement";
type Trigger = ReactElement<{ "aria-describedby"?: string }>;
export function Tooltip({
  children,
  text,
}: {
  children: Trigger;
  text: string;
}) {
  const id = useId();
  const [hover, setHover] = useState(false),
    [focus, setFocus] = useState(false),
    [dismissed, dismiss] = useState(false);
  const visible = (focus || hover) && !dismissed;
  const tipRef = usePopupPlacement<HTMLSpanElement>(visible);
  useEffect(() => {
    if (!visible) return;
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") dismiss(true);
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [visible]);
  return (
    <span
      className="lab-tip-wrap"
      onMouseEnter={() => {
        setHover(true);
        dismiss(false);
      }}
      onMouseLeave={() => setHover(false)}
      onFocus={() => {
        setFocus(true);
        dismiss(false);
      }}
      onBlur={() => setFocus(false)}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span
        ref={tipRef}
        id={id}
        role="tooltip"
        hidden={!visible}
        className="lab-popup lab-tip"
      >
        {text}
      </span>
    </span>
  );
}
