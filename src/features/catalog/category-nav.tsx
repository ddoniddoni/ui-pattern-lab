"use client";
import { useSyncExternalStore } from "react";
import {
  ChevronDown,
  Grid2X2,
  Layers2,
  PanelsTopLeft,
  TextCursorInput,
  Bell,
  Signpost,
  Table2,
  ChartColumn,
  Info,
  Files,
  CalendarDays,
  Activity,
} from "lucide-react";
import type { CategoryId } from "@/lib/catalog/types";

const icons = {
  metrics: ChartColumn,
  notices: Info,
  records: Files,
  schedule: CalendarDays,
  operations: Activity,
  overlay: Layers2,
  disclosure: PanelsTopLeft,
  input: TextCursorInput,
  feedback: Bell,
  navigation: Signpost,
  data: Table2,
  catalog: Grid2X2,
};
const subscribe = (callback: () => void) => {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
};
const currentAnchor = () => window.location.hash.slice(1);
const defaultAnchor = () => "catalog";
type Section = { id: CategoryId | "catalog"; label: string; count: number };

type Filter = { selected: Section["id"]; choose: (id: Section["id"]) => void };
export function CategoryNav({
  items,
  filter,
}: {
  items: Section[];
  filter?: Filter;
}) {
  const hash = useSyncExternalStore(subscribe, currentAnchor, defaultAnchor);
  const active =
    filter?.selected ??
    items.find((item) => item.id === hash && item.count > 0)?.id ??
    "catalog";
  return (
    <nav
      className={filter ? "category-nav filter-nav" : "category-nav"}
      aria-label={filter ? "검색 결과 분류" : "분류별 목록으로 이동"}
    >
      <div className="desktop-nav">
        <p className="nav-label">분류</p>
        {items.map(({ id, label, count }) => {
          const Icon = icons[id];
          const content = (
            <>
              <Icon aria-hidden size={17} />
              <span>{label}</span>
              <small>{count}</small>
            </>
          );
          if (filter)
            return (
              <button
                type="button"
                key={id}
                aria-pressed={active === id}
                onClick={() => filter.choose(id)}
              >
                {content}
              </button>
            );
          return count ? (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
            >
              {content}
            </a>
          ) : (
            <span key={id} className="empty-category">
              {content}
            </span>
          );
        })}
      </div>
      {!filter && (
        <label className="mobile-nav">
          <Grid2X2 aria-hidden size={17} />
          <span>분류 이동</span>
          <select
            aria-label="분류별 목록으로 이동"
            value={active}
            onChange={(event) => {
              window.location.hash = event.target.value;
            }}
          >
            {items.map((item) => (
              <option key={item.id} value={item.id} disabled={!item.count}>
                {item.label} ({item.count})
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden size={14} />
        </label>
      )}
    </nav>
  );
}
