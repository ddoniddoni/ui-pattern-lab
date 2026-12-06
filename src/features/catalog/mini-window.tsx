import type { ReactNode } from "react";
export function MiniWindow({ children }: { children: ReactNode }) {
  return (
    <div className="mini-window">
      <div className="mini-chrome">
        <i />
        <i />
        <i />
      </div>
      <div className="mini-body">{children}</div>
    </div>
  );
}
