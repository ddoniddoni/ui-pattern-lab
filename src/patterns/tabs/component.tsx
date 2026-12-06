"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

type Tab = { id: string; label: string; content: ReactNode };

export function Tabs({
  label,
  items,
}: {
  label: string;
  items: readonly Tab[];
}) {
  const prefix = useId();
  const [selected, select] = useState(items[0]?.id);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const active = items.find((item) => item.id === selected)?.id ?? items[0]?.id;

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    switch (event.key) {
      case "ArrowRight":
        next = (index + 1) % items.length;
        break;
      case "ArrowLeft":
        next = (index + items.length - 1) % items.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = items.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    select(items[next].id);
    buttons.current[next]?.focus();
  }

  return (
    <div className="pattern-tabs">
      <div role="tablist" aria-label={label}>
        {items.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={prefix + "-tab-" + id}
            aria-controls={prefix + "-panel-" + id}
            aria-selected={active === id}
            tabIndex={active === id ? 0 : -1}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            onClick={() => select(id)}
            onKeyDown={(event) => move(event, index)}
          >
            {label}
          </button>
        ))}
      </div>
      {items.map(({ id, content }) => (
        <div
          key={id}
          role="tabpanel"
          id={prefix + "-panel-" + id}
          aria-labelledby={prefix + "-tab-" + id}
          tabIndex={0}
          hidden={active !== id}
        >
          {content}
        </div>
      ))}
    </div>
  );
}
