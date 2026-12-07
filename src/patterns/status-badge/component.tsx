import "./status-badge.css";

import { Check, Clock3, Minus, X } from "lucide-react";

const icons = { success: Check, review: Clock3, pending: Minus, error: X };

export function StatusBadge({
  tone,
  children,
}: {
  tone: keyof typeof icons;
  children: string;
}) {
  const Icon = icons[tone];
  return (
    <span className="status-badge" data-tone={tone}>
      <Icon aria-hidden="true" size="1em" strokeWidth={2.3} />
      {children}
    </span>
  );
}
