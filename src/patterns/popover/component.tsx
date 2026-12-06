"use client";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  useRef,
  useEffect,
  useId,
  type ReactNode,
} from "react";
import { usePopupPlacement } from "../use-popup-placement";
const CloseContext = createContext<() => void>(() => {});
export function PopoverOption({
  value,
  selected,
  onSelect,
}: {
  value: string;
  selected: boolean;
  onSelect: (value: string) => void;
}) {
  const close = useContext(CloseContext);
  return (
    <button
      type="button"
      className="lab-swatch"
      aria-pressed={selected}
      onClick={() => {
        onSelect(value);
        close();
      }}
    >
      {value}
    </button>
  );
}
export function Popover({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const popup = usePopupPlacement<HTMLDivElement>(open);
  const group = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    id = useId();
  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !group.current?.contains(event.target)
      )
        setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, close]);
  return (
    <div
      className="lab-popover-wrap"
      ref={group}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="action-button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      <div ref={popup} id={id} className="lab-popup lab-popover" hidden={!open}>
        <CloseContext.Provider value={close}>{children}</CloseContext.Provider>
      </div>
    </div>
  );
}
