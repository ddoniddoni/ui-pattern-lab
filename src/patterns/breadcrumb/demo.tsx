"use client";
import { useState, useSyncExternalStore } from "react";
import { Breadcrumb } from "./component";
const sections = [
  {
    label: "자료실",
    href: "/demos/breadcrumb?level=0",
    content: "소장 자료를 주제별로 열람합니다.",
  },
  {
    label: "시각 기록",
    href: "/demos/breadcrumb?level=1",
    content: "사진과 스케치를 모은 컬렉션입니다.",
  },
  {
    label: "간판 아카이브",
    href: "/demos/breadcrumb?level=2",
    content: "도시의 글자와 간판을 수집합니다.",
  },
];
function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  return () => window.removeEventListener("popstate", notify);
}
function readLevel() {
  const value = new URLSearchParams(location.search).get("level");
  return location.pathname === "/demos/breadcrumb" &&
    value !== null &&
    ["0", "1", "2"].includes(value)
    ? Number(value)
    : 2;
}
export default function BreadcrumbDemo() {
  const fromUrl = useSyncExternalStore(subscribe, readLevel, () => 2);
  const [local, setLocal] = useState<number | null>(null);
  const level = local ?? fromUrl;
  function navigate(next: number) {
    if (location.pathname === "/demos/breadcrumb") {
      const url = new URL(location.href);
      url.searchParams.set("level", String(next));
      history.pushState(null, "", url);
      window.dispatchEvent(new PopStateEvent("popstate"));
    } else setLocal(next);
  }
  return (
    <section className="demo-surface lab-scene tone-blue">
      <div className="lab-paper">
        <h2>자료 탐색</h2>
        <Breadcrumb
          items={sections.slice(0, level + 1)}
          onNavigate={(item) =>
            navigate(sections.findIndex((s) => s.href === item.href))
          }
        />
        <h3>{sections[level].label}</h3>
        <p>{sections[level].content}</p>
        {level < 2 && (
          <button
            type="button"
            className="action-button"
            onClick={() => navigate(level + 1)}
          >
            {sections[level + 1].label} 열기
          </button>
        )}
      </div>
    </section>
  );
}
