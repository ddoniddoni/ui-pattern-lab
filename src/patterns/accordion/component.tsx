"use client";
import { useId, useState, type ReactNode } from "react";
export function AccordionItem({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = useId(),
    [open, setOpen] = useState(false);
  return (
    <div className="lab-fold">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {title}
          <span aria-hidden>{open ? "−" : "+"}</span>
        </button>
      </h3>
      <div id={id} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
