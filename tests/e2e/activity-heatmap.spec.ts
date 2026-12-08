import { expect, test, type Page } from "@playwright/test";

function heatmap(page: Page) {
  const grid = page.getByRole("grid", { name: "지난 1년 일별 주문 수" });
  return {
    grid,
    cell: (name: string) =>
      grid.getByRole("button", { name: new RegExp(`^${name}, 주문 \\d+건$`) }),
    selected: grid
      .getByRole("gridcell", { selected: true })
      .getByRole("button"),
    tabbable: grid.locator('button[tabindex="0"]'),
    detail: page.locator(".heatmap-detail"),
    period: page.locator(".heatmap-period p"),
  };
}

test("방향키와 Page 키로 하루, 일주일, 한 달씩 옮기고 고른 날을 글로 보여 준다", async ({
  page,
}) => {
  await page.goto("/demos/activity-heatmap");
  const view = heatmap(page);
  await expect(view.grid.getByRole("row")).toHaveCount(7);
  await expect(
    view.grid.getByRole("row").first().getByRole("gridcell"),
  ).toHaveCount(53);
  await expect(view.period).toHaveText(
    "2025년 12월 9일부터 2026년 12월 8일까지",
  );
  await expect(view.cell("2025년 12월 9일 화요일")).toHaveCount(1);
  await expect(view.cell("2025년 12월 8일 월요일")).toHaveCount(0);
  await expect(view.tabbable).toHaveCount(1);
  await expect(view.selected).toHaveAccessibleName(
    /^12월 8일 화요일, 주문 \d+건$/,
  );

  await view.selected.focus();
  const moves = [
    ["ArrowUp", "12월 7일 월요일"],
    ["ArrowLeft", "11월 30일 월요일"],
    ["Home", "11월 29일 일요일"],
    ["End", "12월 5일 토요일"],
    ["PageUp", "11월 5일 목요일"],
    ["PageDown", "12월 5일 토요일"],
    ["ArrowRight", "12월 8일 화요일"],
    ["ArrowDown", "12월 8일 화요일"],
  ] as const;
  for (const [key, name] of moves) {
    await page.keyboard.press(key);
    const cell = view.cell(name);
    await expect(cell).toBeFocused();
    await expect(view.selected).toHaveAccessibleName(new RegExp(`^${name}, `));
    await expect(view.tabbable).toHaveCount(1);
    await expect(view.detail.locator("strong")).toHaveText(name);
    const label = await cell.getAttribute("aria-label");
    await expect(view.detail.locator(".heatmap-detail-count")).toHaveText(
      label?.split(", ")[1] ?? "",
    );
  }
});

test("마우스를 올리면 미리 보여 주되 선택은 누를 때만 바뀐다", async ({
  page,
}) => {
  await page.goto("/demos/activity-heatmap");
  const view = heatmap(page);
  const tag = view.detail.locator(".heatmap-detail-tag");
  const march = view.cell("3월 3일 화요일");
  await expect(tag).toBeHidden();

  await march.hover();
  await expect(view.detail).toHaveAttribute("data-preview", "true");
  await expect(view.detail.locator("strong")).toHaveText("3월 3일 화요일");
  await expect(tag).toBeVisible();
  await expect(view.selected).toHaveAccessibleName(/^12월 8일 화요일, /);

  await page.mouse.move(0, 0);
  await expect(view.detail.locator("strong")).toHaveText("12월 8일 화요일");
  await expect(view.detail).not.toHaveAttribute("data-preview");

  await march.click();
  await expect(march).toBeFocused();
  await expect(march).toHaveAttribute("tabindex", "0");
  await expect(view.selected).toHaveAccessibleName(/^3월 3일 화요일, /);
  await expect(view.detail.locator("strong")).toHaveText("3월 3일 화요일");
  await expect(tag).toBeHidden();
});

test("범례는 다섯 단계의 범위를 숫자로 적고 0인 날도 테두리로 보인다", async ({
  page,
}) => {
  await page.goto("/demos/activity-heatmap");
  const view = heatmap(page);
  const legend = page.getByRole("list", { name: "색 단계" });
  await expect(legend.getByRole("listitem")).toHaveText([
    "0건",
    "1~4건",
    "5~9건",
    "10~15건",
    "16건 이상",
  ]);

  // 여름 휴가로 문을 닫은 날
  const closed = view.grid.getByRole("button", {
    name: "8월 5일 수요일, 주문 0건",
  });
  await expect(closed).toHaveAttribute("data-level", "0");
  await expect(closed).toHaveCSS("box-shadow", /inset/);
  await expect(
    view.grid.locator('button[data-level="4"]').first(),
  ).toBeVisible();
});

test("좁은 화면에서는 최근 석 달만 보이고 이전 기간으로 넘길 수 있다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/demos/activity-heatmap");
  const view = heatmap(page);
  const previous = page.getByRole("button", { name: "이전 기간" });
  const next = page.getByRole("button", { name: "다음 기간" });

  await expect(view.period).toHaveText("9월 13일부터 12월 8일까지");
  await expect(
    view.grid.getByRole("row").first().getByRole("gridcell"),
  ).toHaveCount(13);
  await expect(next).toHaveAttribute("aria-disabled", "true");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);

  // 고른 날이 화면 밖으로 나가면 보이는 기간의 마지막 날이 Tab을 받는다.
  await previous.click();
  await expect(view.period).toHaveText("6월 14일부터 9월 12일까지");
  await expect(view.selected).toHaveCount(0);
  await expect(view.tabbable).toHaveAccessibleName(/^9월 12일 토요일, /);
  await next.click();
  await expect(view.period).toHaveText("9월 13일부터 12월 8일까지");

  // 키보드로 화면 밖의 날로 가면 그 주가 보이도록 기간을 옮긴다.
  await view.selected.focus();
  for (const name of ["11월 8일 일요일", "10월 8일 목요일", "9월 8일 화요일"]) {
    await page.keyboard.press("PageUp");
    await expect(view.cell(name)).toBeFocused();
  }
  await expect(view.period).toHaveText("9월 6일부터 12월 5일까지");
  await expect(view.detail.locator("strong")).toHaveText("9월 8일 화요일");

  for (let click = 0; click < 3; click++) await previous.click();
  await expect(view.period).toHaveText(
    "2025년 12월 9일부터 2026년 3월 7일까지",
  );
  await expect(previous).toHaveAttribute("aria-disabled", "true");
  await expect(previous).toBeFocused();
  await expect(view.cell("2025년 12월 9일 화요일")).toBeVisible();
});
