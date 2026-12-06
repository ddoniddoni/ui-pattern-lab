"use client";
import { useLayoutEffect, useState, useRef, useId } from "react";
import { usePopupPlacement } from "../use-popup-placement";

const listHeight = 3 * 44;

export function Combobox({
  label,
  options,
  onSelect,
}: {
  label: string;
  options: readonly string[];
  onSelect: (value: string) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const popup = usePopupPlacement<HTMLDivElement>(open, listHeight);
  const query = text.trim().toLocaleLowerCase();
  const matches = options.filter((o) => o.toLocaleLowerCase().includes(query));

  useLayoutEffect(() => {
    const panel = list.current;
    if (!open || !panel) return;
    const option = panel.children[active];
    if (!option) {
      panel.scrollTop = 0;
      return;
    }
    // scrollIntoView would also scroll the page behind the list.
    const reveal = () => {
      const box = option.getBoundingClientRect();
      const viewport = panel.getBoundingClientRect();
      if (box.bottom > viewport.bottom)
        panel.scrollTop += box.bottom - viewport.bottom;
      else if (box.top < viewport.top)
        panel.scrollTop += box.top - viewport.top;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [open, active, query]);

  function close() {
    setOpen(false);
    setActive(-1);
  }
  function edit(value: string) {
    setText(value);
    setActive(-1);
    setOpen(true);
    onSelect("");
  }
  function select(value: string) {
    setText(value);
    onSelect(value);
    close();
  }
  return (
    <div className="lab-field">
      <label htmlFor={id}>{label}</label>
      <div className="lab-input-row">
        <input
          ref={input}
          id={id}
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={id + "-list"}
          aria-activedescendant={
            open && active >= 0 ? id + "-" + active : undefined
          }
          value={text}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={close}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Escape") {
              close();
            }
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
              if (matches.length)
                setActive((i) =>
                  e.key === "ArrowDown"
                    ? (i + 1) % matches.length
                    : i <= 0
                      ? matches.length - 1
                      : i - 1,
                );
            }
            if (e.key === "Enter" && open && matches[active]) {
              e.preventDefault();
              select(matches[active]);
            }
          }}
        />
        <button
          type="button"
          className="action-button"
          onClick={() => {
            input.current?.focus({ preventScroll: true });
            edit("");
          }}
        >
          지우기
        </button>
        <div
          ref={popup}
          className="lab-popup lab-options"
          hidden={!open}
          onMouseDown={(event) => event.preventDefault()}
        >
          <ul
            ref={list}
            id={id + "-list"}
            role="listbox"
            aria-label={label + " 후보"}
            hidden={!matches.length}
          >
            {matches.map((name, i) => (
              <li
                id={id + "-" + i}
                key={name}
                role="option"
                aria-selected={active === i}
                onClick={() => select(name)}
              >
                {name}
              </li>
            ))}
          </ul>
          {open && !matches.length && (
            <p role="status">일치하는 공간이 없습니다.</p>
          )}
        </div>
      </div>
    </div>
  );
}
