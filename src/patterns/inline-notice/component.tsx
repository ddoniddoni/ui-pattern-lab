import "./inline-notice.css";

import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export function InlineNotice({
  title,
  children,
  tone = "info",
}: {
  title: string;
  children: ReactNode;
  tone?: "info" | "warning";
}) {
  const Icon = tone === "warning" ? TriangleAlert : Info;
  return (
    <div
      className="inline-notice"
      data-tone={tone}
      role="note"
      aria-label={title}
    >
      <Icon aria-hidden="true" size="1.3em" />
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}
