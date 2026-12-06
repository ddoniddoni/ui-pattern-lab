"use client";

import { Check, ChevronDown } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { usePopupPlacement } from "../use-popup-placement";
import "./selection-menu.css";

type Props<Value extends string> = {
  label: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

function focusItem(list: HTMLDivElement | null, index: number) {
  const item = list?.children[index];
  if (!list || !(item instanceof HTMLElement)) return;
  item.focus({ preventScroll: true });
  const top = item.offsetTop;
  const bottom = top + item.offsetHeight;
  if (top < list.scrollTop) list.scrollTop = top;
  if (bottom > list.scrollTop + list.clientHeight)
    list.scrollTop = bottom - list.clientHeight;
}

export function SelectionMenu<Value extends string>({
  label,
  options,
  value,
  onChange,
}: Props<Value>) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = usePopupPlacement<HTMLDivElement>(open);
  const pointer = useRef<number | null>(null);
  const initialIndex = useRef(0);
  const selected = options.findIndex((option) => option.value === value);

  function show(index: number) {
    initialIndex.current = Math.max(0, index);
    setOpen(true);
  }

  function close() {
    pointer.current = null;
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function choose(index: number) {
    close();
    if (index !== selected) onChange(options[index].value);
  }

  useLayoutEffect(() => {
    if (open) focusItem(menu.current, initialIndex.current);
  }, [open, menu]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !trigger.current?.parentElement?.contains(event.target)
      ) {
        pointer.current = null;
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [open]);

  // 포인터를 버튼에 캡처한 동안에는 실제로 가리키는 항목을 좌표로 찾는다.
  function pointedItem(event: ReactPointerEvent<HTMLButtonElement>) {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const item = target?.closest('[role="menuitemradio"]');
    if (!item || !menu.current || item.parentElement !== menu.current)
      return -1;
    return Array.from(menu.current.children).indexOf(item);
  }

  function navigate(event: KeyboardEvent, index: number) {
    const last = options.length - 1;
    switch (event.key) {
      case "ArrowDown":
        focusItem(menu.current, index === last ? 0 : index + 1);
        break;
      case "ArrowUp":
        focusItem(menu.current, index === 0 ? last : index - 1);
        break;
      case "Home":
        focusItem(menu.current, 0);
        break;
      case "End":
        focusItem(menu.current, last);
        break;
      case "Escape":
        close();
        break;
      case "Tab":
        setOpen(false);
        return;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div className="selection-menu">
      <button
        type="button"
        className="selection-trigger"
        ref={trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={[label, options[selected]?.label].join(" ").trim()}
        disabled={!options.length}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.preventDefault();
          if (open) return close();
          pointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          show(selected);
        }}
        onPointerMove={(event) => {
          if (event.pointerId !== pointer.current) return;
          const index = pointedItem(event);
          if (index !== -1) focusItem(menu.current, index);
        }}
        onPointerUp={(event) => {
          if (event.pointerId !== pointer.current) return;
          pointer.current = null;
          const index = pointedItem(event);
          if (index !== -1) return choose(index);
          if (
            !event.currentTarget.contains(
              document.elementFromPoint(event.clientX, event.clientY),
            )
          )
            close();
        }}
        onLostPointerCapture={(event) => {
          if (event.pointerId === pointer.current) close();
        }}
        onClick={(event) => {
          if (event.detail === 0) {
            if (open) close();
            else show(selected);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show(event.key === "ArrowDown" ? 0 : options.length - 1);
          }
        }}
      >
        <span className="selection-label">
          {options.map((option, index) => (
            <span key={option.value} aria-hidden={index !== selected}>
              {option.label}
            </span>
          ))}
          {selected < 0 && <span>{label}</span>}
        </span>
        <ChevronDown aria-hidden size={17} />
      </button>
      <div
        className="selection-panel"
        role="menu"
        ref={menu}
        id={id}
        aria-label={label}
        hidden={!open}
        onFocus={({ currentTarget, target }) => {
          currentTarget.style.setProperty(
            "--item-top",
            target.offsetTop + "px",
          );
          currentTarget.style.setProperty(
            "--item-height",
            target.offsetHeight + "px",
          );
        }}
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            setOpen(false);
        }}
      >
        {options.map((option, index) => (
          <button
            type="button"
            role="menuitemradio"
            aria-checked={index === selected}
            tabIndex={-1}
            key={option.value}
            onKeyDown={(event) => navigate(event, index)}
            onClick={() => choose(index)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse" && pointer.current === null)
                focusItem(menu.current, index);
            }}
          >
            {option.label}
            {index === selected && (
              <Check size={18} aria-hidden strokeWidth={2.6} />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
