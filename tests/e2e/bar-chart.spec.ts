import { expect, test, type Page } from "@playwright/test";

function chart(page: Page) {
  const list = page.getByRole("list", { name: "2026년 월별 예약 수" });
  return {
    list,
    bar: (name: string) => list.getByRole("button", { name, exact: true }),
    info: page.locator(".bar-info"),
  };
}

test("막대를 누르면 값과 지난달 대비 변화를 알리고 목표를 넘은 막대는 무늬와 색으로 구분한다", async ({
  page,
}) => {
  await page.goto("/demos/bar-chart");
  const { list, bar, info } = chart(page);
  await expect(list.getByRole("button")).toHaveCount(12);
  await expect(info).toHaveAttribute("role", "status");

  const december = bar("12월, 예약 35건");
  await expect(december).toHaveAttribute("aria-pressed", "true");
  await expect(info).toContainText("2026년 12월");
  await expect(info).toContainText("지난달보다 7건 늘었어요");
  await expect(info).toContainText("목표까지 5건 모자라요");

  const march = bar("3월, 예약 42건, 목표 넘음");
  await march.click();
  await expect(march).toHaveAttribute("aria-pressed", "true");
  await expect(december).toHaveAttribute("aria-pressed", "false");
  await expect(info.locator(".bar-info-value")).toHaveText("예약 42건");
  await expect(info).toContainText("지난달보다 42건 늘었어요");
  await expect(info).toContainText("목표보다 2건 많아요");
  await expect(info.locator(".bar-info-change")).toHaveAttribute(
    "data-trend",
    "up",
  );

  await expect(list.getByRole("button", { name: /목표 넘음$/ })).toHaveCount(6);
  await expect(page.locator(".bar-summary")).toContainText("6개월");
  await expect(page.locator(".bar-summary")).toContainText("475건");
  const legend = page.getByRole("list", { name: "범례" });
  await expect(legend).toContainText("월 목표 40건");
  await expect(legend).toContainText("목표를 넘은 막대");

  // 목표를 넘은 막대는 빗금 무늬와 다른 색을 함께 갖는다.
  const over = march.locator(".bar-chart-bar");
  const under = bar("4월, 예약 36건").locator(".bar-chart-bar");
  await expect(over).not.toHaveCSS("background-image", "none");
  await expect(under).toHaveCSS("background-image", "none");
  const colors = await Promise.all(
    [over, under].map((item) =>
      item.evaluate((element) => getComputedStyle(element).backgroundColor),
    ),
  );
  expect(colors[0]).not.toBe(colors[1]);
});

test("좌우 방향키와 Home, End로 막대를 옮기며 고르고 Tab은 고른 막대 하나만 받는다", async ({
  page,
}) => {
  await page.goto("/demos/bar-chart");
  const { list, bar, info } = chart(page);
  await expect(list).toHaveAccessibleDescription(
    "막대를 누르거나 좌우 방향키로 옮기세요",
  );
  const december = bar("12월, 예약 35건");
  const november = bar("11월, 예약 28건");
  const january = bar("1월, 예약 31건");

  await december.focus();
  await page.keyboard.press("ArrowRight");
  await expect(december).toBeFocused();
  await expect(december).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("ArrowLeft");
  await expect(november).toBeFocused();
  await expect(november).toHaveAttribute("aria-pressed", "true");
  await expect(november).toHaveAttribute("tabindex", "0");
  await expect(december).toHaveAttribute("tabindex", "-1");
  await expect(info).toContainText("2026년 11월");
  await expect(info).toContainText("지난달보다 24건 줄었어요");
  await expect(info.locator(".bar-info-change")).toHaveAttribute(
    "data-trend",
    "down",
  );

  await page.keyboard.press("Home");
  await expect(january).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(january).toBeFocused();
  await expect(info).toContainText("비교할 지난달 자료가 없어요");
  await expect(info).toContainText("목표까지 9건 모자라요");

  await page.keyboard.press("Tab");
  await expect(page.locator(".bar-chart-column:focus")).toHaveCount(0);
  await page.keyboard.press("Shift+Tab");
  await expect(january).toBeFocused();

  await page.keyboard.press("End");
  await expect(december).toBeFocused();
  await expect(info).toContainText("2026년 12월");
});

test("값이 0인 막대도 칸 어디를 눌러도 고를 수 있다", async ({ page }) => {
  await page.goto("/demos/bar-chart");
  const { bar, info } = chart(page);
  const february = bar("2월, 예약 0건");
  const box = await february.boundingBox();
  if (!box) throw new Error("2월 막대를 찾을 수 없습니다.");
  expect(box.height).toBeGreaterThanOrEqual(44);
  // 막대가 올라오는 움직임이 끝나면 최소 높이의 자리가 보인다.
  const visible = february.locator(".bar-chart-bar");
  await expect
    .poll(async () => (await visible.boundingBox())?.height ?? 0)
    .toBeGreaterThan(0);

  // 보이는 막대에서 멀리 떨어진 칸 위쪽을 누른다.
  await february.click({ position: { x: box.width / 2, y: 12 } });
  await expect(february).toHaveAttribute("aria-pressed", "true");
  await expect(info.locator(".bar-info-value")).toHaveText("예약 0건");
  await expect(info).toContainText("지난달보다 31건 줄었어요");
  await expect(info).toContainText("정비 기간이라 쉬었어요");

  await page.keyboard.press("ArrowRight");
  await expect(bar("3월, 예약 42건, 목표 넘음")).toBeFocused();
  await expect(info).toContainText("지난달보다 42건 늘었어요");
});

test("표로 보기는 같은 자료를 보여 주고 고른 달의 행을 표시한다", async ({
  page,
}) => {
  await page.goto("/demos/bar-chart");
  const { bar } = chart(page);
  await page.locator("summary", { hasText: "표로 보기" }).click();
  const table = page.getByRole("table", {
    name: "2026년 월별 예약 수, 월 목표 40건",
  });
  await expect(table.getByRole("row")).toHaveCount(13);
  const current = table.locator("tr[aria-current]");
  await expect(current).toHaveCount(1);
  await expect(current).toContainText("12월");
  await expect(current).toContainText("35건");
  await expect(current).toContainText("못 미침");

  await bar("8월, 예약 63건, 목표 넘음").click();
  await expect(current).toContainText("8월");
  await expect(current).toContainText("63건");
  await expect(current).toContainText("넘음");
  await expect(table.getByRole("row", { name: "2월 0건 못 미침" })).toHaveCount(
    1,
  );
});

test.describe("좁은 화면", () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test("가로축은 짧은 이름을 쓰고 전체 이름은 선택 정보에 보이며 넘침이 없다", async ({
    page,
  }) => {
    await page.goto("/demos/bar-chart");
    const { bar, info } = chart(page);
    const march = bar("3월, 예약 42건, 목표 넘음");
    await expect(march.locator(".bar-chart-tick-short")).toBeVisible();
    await expect(march.locator(".bar-chart-tick-short")).toHaveText("3");
    await expect(march.locator(".bar-chart-tick-full")).toBeHidden();

    await march.click();
    await expect(info).toContainText("2026년 3월");
    const box = await march.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
});

test("넓은 화면의 가로축은 전체 이름을 쓴다", async ({ page }) => {
  await page.goto("/demos/bar-chart");
  const march = chart(page).bar("3월, 예약 42건, 목표 넘음");
  await expect(march.locator(".bar-chart-tick-full")).toBeVisible();
  await expect(march.locator(".bar-chart-tick-short")).toBeHidden();
});
