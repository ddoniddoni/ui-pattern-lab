import { expect, test, type Page } from "@playwright/test";

function calendar(page: Page) {
  const grid = page.getByRole("grid");
  return {
    grid,
    cell: (name: string) =>
      grid.getByRole("button", { name: new RegExp(`^${name}, 예약 \\d+건, `) }),
    selected: grid
      .getByRole("gridcell", { selected: true })
      .getByRole("button"),
    tabbable: grid.locator('button[tabindex="0"]'),
    title: page.locator(".month-calendar-title"),
    agenda: (name: string | RegExp) => page.getByRole("region", { name }),
  };
}

test("방향키와 Page 키로 하루, 일주일, 한 달씩 옮기고 달이 바뀌면 이름을 알린다", async ({
  page,
}) => {
  await page.goto("/demos/month-calendar");
  const view = calendar(page);
  await expect(view.title).toHaveText("2026년 12월");
  await expect(view.title).toHaveAttribute("aria-live", "polite");
  await expect(view.grid).toHaveAccessibleName("2026년 12월");
  await expect(view.grid.getByRole("row")).toHaveCount(7);
  await expect(view.grid.getByRole("columnheader")).toHaveCount(7);
  await expect(view.grid.getByRole("gridcell")).toHaveCount(42);
  await expect(view.tabbable).toHaveCount(1);
  await expect(view.selected).toHaveAccessibleName(
    "12월 8일 화요일, 예약 3건, 남은 객실 3",
  );

  await view.selected.focus();
  const moves = [
    ["ArrowRight", "12월 9일 수요일", "2026년 12월"],
    ["ArrowDown", "12월 16일 수요일", "2026년 12월"],
    ["ArrowLeft", "12월 15일 화요일", "2026년 12월"],
    ["ArrowUp", "12월 8일 화요일", "2026년 12월"],
    ["Home", "12월 6일 일요일", "2026년 12월"],
    ["End", "12월 12일 토요일", "2026년 12월"],
    ["PageDown", "1월 12일 화요일", "2027년 1월"],
    ["PageUp", "12월 12일 토요일", "2026년 12월"],
    ["ArrowUp", "12월 5일 토요일", "2026년 12월"],
    ["ArrowUp", "11월 28일 토요일", "2026년 11월"],
  ] as const;
  for (const [key, name, month] of moves) {
    await page.keyboard.press(key);
    const cell = view.cell(name);
    await expect(cell).toBeFocused();
    await expect(view.title).toHaveText(month);
    await expect(view.selected).toHaveAccessibleName(new RegExp(`^${name}, `));
    await expect(view.tabbable).toHaveCount(1);
    await expect(view.agenda(new RegExp(`^${name}, `))).toBeVisible();
  }
});

test("Page 키로 달을 넘길 때 없는 날짜는 그 달의 마지막 날로 맞춘다", async ({
  page,
}) => {
  await page.goto("/demos/month-calendar");
  const view = calendar(page);

  await view.cell("12월 31일 목요일").click();
  await page.keyboard.press("PageUp");
  await expect(view.cell("11월 30일 월요일")).toBeFocused();
  await expect(view.title).toHaveText("2026년 11월");
  await page.keyboard.press("PageDown");
  await expect(view.cell("12월 30일 수요일")).toBeFocused();
  await expect(view.title).toHaveText("2026년 12월");

  await view.cell("12월 31일 목요일").click();
  await page.keyboard.press("PageDown");
  await expect(view.cell("1월 31일 일요일")).toBeFocused();
  await expect(view.title).toHaveText("2027년 1월");
  await page.keyboard.press("PageDown");
  await expect(view.cell("2월 28일 일요일")).toBeFocused();
  await expect(view.title).toHaveText("2027년 2월");
  await expect(view.selected).toHaveAccessibleName(/^2월 28일 일요일, /);
});

test("앞뒤 달의 흐린 날을 누르면 그 달로 넘어가고 달 버튼은 고른 날을 같은 날짜로 옮긴다", async ({
  page,
}) => {
  await page.goto("/demos/month-calendar");
  const view = calendar(page);
  const previous = page.getByRole("button", { name: "이전 달" });
  const next = page.getByRole("button", { name: "다음 달" });

  const lastOfNovember = view.cell("11월 30일 월요일");
  await expect(lastOfNovember).toHaveAttribute("data-outside", "true");
  await lastOfNovember.click();
  await expect(view.title).toHaveText("2026년 11월");
  await expect(view.selected).toHaveAccessibleName(/^11월 30일 월요일, /);
  await expect(view.cell("11월 30일 월요일")).not.toHaveAttribute(
    "data-outside",
  );
  await expect(view.cell("11월 30일 월요일")).toBeFocused();

  await next.click();
  await expect(view.title).toHaveText("2026년 12월");
  await expect(view.selected).toHaveAccessibleName(/^12월 30일 수요일, /);
  await expect(next).toBeFocused();

  const january = view.cell("2027년 1월 2일 토요일");
  await expect(january).toHaveAttribute("data-outside", "true");
  await january.click();
  await expect(view.title).toHaveText("2027년 1월");
  await expect(view.selected).toHaveAccessibleName(/^1월 2일 토요일, /);

  await previous.click();
  await expect(view.title).toHaveText("2026년 12월");
  await expect(view.selected).toHaveAccessibleName(/^12월 2일 수요일, /);
  await expect(previous).toBeFocused();
});

test('칸에는 일정을 두 개까지 보이고 나머지는 "외 n건"으로 줄이며 칸 높이는 같다', async ({
  page,
}) => {
  await page.goto("/demos/month-calendar");
  const view = calendar(page);
  const christmasEve = view.cell("12월 24일 목요일");
  const today = view.cell("12월 8일 화요일");
  const empty = view.cell("12월 14일 월요일");

  await expect(christmasEve).toHaveAccessibleName(
    "12월 24일 목요일, 예약 6건, 만실",
  );
  await expect(christmasEve.locator(".month-calendar-chip")).toHaveText([
    "솔바람",
    "물소리",
  ]);
  await expect(christmasEve.locator(".month-calendar-more")).toHaveText(
    "외 4건",
  );
  await expect(christmasEve.locator(".month-calendar-summary")).toHaveText(
    "만실",
  );
  await expect(today.locator(".month-calendar-more")).toHaveText("외 1건");
  await expect(today.locator(".month-calendar-summary")).toHaveText("3실 남음");
  await expect(empty).toHaveAccessibleName(
    "12월 14일 월요일, 예약 0건, 남은 객실 6",
  );
  await expect(empty.locator(".month-calendar-chip")).toHaveCount(0);

  const heights = await Promise.all(
    [christmasEve, today, empty].map(async (cell) => {
      const box = await cell.boundingBox();
      return Math.round(box?.height ?? 0);
    }),
  );
  expect(heights[0]).toBeGreaterThan(0);
  expect(new Set(heights).size).toBe(1);

  await christmasEve.click();
  const agenda = view.agenda("12월 24일 목요일, 예약 6건, 만실");
  await expect(agenda.getByRole("listitem")).toHaveCount(6);
  await expect(agenda.getByRole("listitem").first()).toContainText("솔바람");

  await empty.click();
  await expect(view.agenda(/^12월 14일 월요일, /)).toContainText(
    "이날은 예약이 없어요",
  );
});

test("오늘은 테두리와 오늘 글자로 표시하고 다른 달에서는 보이지 않는다", async ({
  page,
}) => {
  await page.goto("/demos/month-calendar");
  const view = calendar(page);
  const today = view.cell("12월 8일 화요일");
  await expect(today).toHaveAttribute("aria-current", "date");
  await expect(today.locator(".month-calendar-today")).toHaveText("오늘");
  await expect(today.locator(".month-calendar-today")).toBeVisible();
  await expect(today).toHaveCSS("box-shadow", /inset/);
  await expect(view.grid.locator('[aria-current="date"]')).toHaveCount(1);

  await page.getByRole("button", { name: "다음 달" }).click();
  await expect(view.title).toHaveText("2027년 1월");
  await expect(view.grid.locator('[aria-current="date"]')).toHaveCount(0);
});

test("좁은 화면에서는 칸에 날짜와 점만 남기고 고른 날의 예약을 달력 아래 목록으로 보여 준다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/demos/month-calendar");
  const view = calendar(page);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);

  const today = view.cell("12월 8일 화요일");
  await expect(today.locator(".month-calendar-dots i")).toHaveCount(3);
  await expect(today.locator(".month-calendar-dots i").first()).toBeVisible();
  await expect(today.locator(".month-calendar-chip").first()).toBeHidden();
  await expect(today.locator(".month-calendar-more")).toBeHidden();
  await expect(today.locator(".month-calendar-summary")).toBeHidden();
  await expect(today.locator(".month-calendar-today")).toBeVisible();

  // 만실은 좁은 칸에서도 점 대신 글자로 보인다.
  const christmasEve = view.cell("12월 24일 목요일");
  await expect(christmasEve.locator(".month-calendar-summary")).toBeVisible();
  await expect(christmasEve.locator(".month-calendar-summary")).toHaveText(
    "만실",
  );
  await expect(christmasEve.locator(".month-calendar-dots")).toBeHidden();

  await christmasEve.click();
  const agenda = view.agenda("12월 24일 목요일, 예약 6건, 만실");
  await expect(agenda.getByRole("listitem")).toHaveCount(6);
  await expect(agenda.getByRole("listitem").first()).toBeVisible();
  const gridBox = await view.grid.boundingBox();
  const agendaBox = await agenda.boundingBox();
  expect(gridBox).not.toBeNull();
  expect(agendaBox).not.toBeNull();
  if (gridBox && agendaBox) {
    expect(agendaBox.y).toBeGreaterThanOrEqual(gridBox.y + gridBox.height - 1);
  }
});
