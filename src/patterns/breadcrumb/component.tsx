"use client";
export type Crumb = { label: string; href: string };
export function Breadcrumb({
  items,
  onNavigate,
}: {
  items: readonly Crumb[];
  onNavigate: (item: Crumb) => void;
}) {
  return (
    <nav aria-label="자료 위치">
      <ol className="lab-crumbs">
        {items.map((item, i) => (
          <li key={item.href}>
            {i > 0 && <span aria-hidden>› </span>}
            {i === items.length - 1 ? (
              <span aria-current="page">{item.label}</span>
            ) : (
              <a
                href={item.href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
                  e.preventDefault();
                  onNavigate(item);
                }}
              >
                {item.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
