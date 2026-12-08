import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { readyPatterns } from "@/lib/catalog";

async function openCatalog(page: Page) {
  await page.goto("/");
  // The streamed catalog and its Suspense fallback can briefly coexist.
  await expect(
    page.getByRole("searchbox", { name: "패턴 검색" }),
  ).toBeEnabled();
}

test("공개 목록의 실제 소스와 공유 주소, 독립 데모의 색인 제외가 일치한다", async ({
  page,
  request,
}) => {
  test.setTimeout(90000);
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = Array.from(
    xml.matchAll(/<loc>(.*?)<\/loc>/g),
    (m) => new URL(m[1]),
  );
  const paths = urls.map((url) => url.pathname);
  expect(new Set(paths).size).toEqual(paths.length);
  expect(paths.filter((p) => p.startsWith("/patterns/")).sort()).toEqual(
    readyPatterns.map((p) => "/patterns/" + p.slug).sort(),
  );
  expect(paths).not.toContain("/favorites");
  expect(paths.some((p) => p.startsWith("/demos/"))).toBe(false);
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Sitemap: " + urls[0].origin + "/sitemap.xml",
  );
  await openCatalog(page);
  const links = page.locator("#comparisons").getByRole("link");
  await expect(links).toHaveCount(
    paths.filter((path) => path.startsWith("/compare/")).length,
  );
  const comparisons = await links.evaluateAll((els) =>
    els.map((el) => el.getAttribute("href")),
  );
  expect(paths.filter((p) => p.startsWith("/compare/")).sort()).toEqual(
    [...comparisons].sort(),
  );
  for (const url of urls) {
    const response = await page.goto(url.pathname);
    expect(response?.status()).toBe(200);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      url.href,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      url.href,
    );
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
      "content",
      await page.getByRole("heading", { level: 1 }).innerText(),
    );
    if (url.pathname.startsWith("/compare/")) {
      const links = await page
        .locator(".compare-heading a")
        .evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href")));
      expect(links).toHaveLength(2);
      for (const path of links) expect(paths).toContain(path);
      await expect(page.getByRole("button", { name: "초기화" })).toHaveCount(2);
    }
    if (!url.pathname.startsWith("/patterns/")) continue;
    const slug = url.pathname.split("/").pop()!;
    await page.getByRole("tab", { name: "코드", exact: true }).click();
    const sources = [
      ["Component", "component.tsx"],
      ["Usage", "demo.tsx"],
    ];
    if (
      [
        "combobox",
        "popover",
        "tooltip",
        "selection-menu",
        "notification-center",
      ].includes(slug)
    ) {
      sources.push(["Placement", "../use-popup-placement.ts"]);
    }
    if (["date-range-picker", "month-calendar"].includes(slug))
      sources.push(["Calendar", "calendar.ts"]);
    const helpers: Record<string, string> = {
      "mention-input": "mention.ts",
      lightbox: "photos.tsx",
      "table-of-contents": "reading-position.ts",
      "kanban-board": "kanban-move.ts",
      "activity-heatmap": "heatmap-calendar.ts",
      "time-slot-picker": "slot-time.ts",
      "multi-step-form": "stay-booking.ts",
      "color-picker": "color.ts",
      "image-cropper": "photos.tsx",
      "signature-pad": "signature-strokes.ts",
      "diff-viewer": "diff.ts",
      "log-viewer": "log-lines.ts",
      "period-metrics": "booking-stats.ts",
      "donut-chart": "donut-geometry.ts",
      "read-more": "visible-lines.ts",
      "advanced-options": "business-card.ts",
    };
    if (helpers[slug]) sources.push(["Helper", helpers[slug]]);
    if (
      [
        "selection-menu",
        "amount-input",
        "swipe-actions",
        "snap-bottom-sheet",
        "pull-to-refresh",
        "hold-to-confirm",
        "reorderable-list",
        "metric-card",
        "proportion-bar",
        "ranked-list",
        "status-badge",
        "inline-notice",
        "step-indicator",
        "description-list",
        "activity-timeline",
        "invoice-summary",
        "meeting-card",
        "daily-agenda",
        "time-zone-list",
        "usage-gauge",
        "uptime-history",
        "deployment-summary",
      ].includes(slug)
    )
      sources.push(["Styles", slug + ".css"]);
    for (const [tab, file] of sources) {
      await page.getByRole("tab", { name: tab, exact: true }).click();
      const source = await readFile(
        join(process.cwd(), "src/patterns", slug, file),
        "utf8",
      );
      await expect(page.locator(".highlighted:visible code")).toHaveJSProperty(
        "textContent",
        source,
      );
    }
    const demo = await request.get("/demos/" + slug);
    expect(demo.status()).toBe(200);
    expect(await demo.text()).toMatch(/name="robots" content="noindex/);
  }
  for (const path of [
    "/compare/not-registered",
    "/patterns/not-registered",
    "/demos/not-registered",
  ])
    expect((await request.get(path)).status()).toBe(404);
});

test("화면 폭과 감소 모션에 맞춰 비교 배치와 가까운 썸네일만 유지한다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 768, 1023, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await openCatalog(page);
    const cards = page.getByRole("article");
    await expect(cards).toHaveCount(readyPatterns.length);
    const nav = page.getByRole("navigation", { name: "분류별 목록으로 이동" });
    await expect(nav.getByRole("link", { name: /전체 패턴/ })).toBeVisible({
      visible: width >= 1024,
    });
    await expect(nav.getByRole("combobox")).toBeVisible({
      visible: width < 1024,
    });
    const scene = cards.first().locator(".thumbnail > *");
    await expect(scene).toBeVisible();
    const last = cards.last();
    await last.scrollIntoViewIfNeeded();
    await expect(scene).toHaveCount(0);
    await expect(last.locator(".mini-example em").first()).toHaveCSS(
      "animation-name",
      "none",
    );
    for (const path of [
      "/favorites",
      "/patterns/data-table",
      "/compare/select-combobox",
    ]) {
      await page.goto(path);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    const columns = await page
      .locator(".compare-grid")
      .evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
      );
    expect(columns).toBe(width >= 768 ? 2 : 1);
  }
});
