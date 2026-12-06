import { expect, test } from "@playwright/test";

test("누른 채 끌어서 선택하고 메뉴 밖에서 놓으면 취소한다", async ({
  page,
}) => {
  await page.goto("/demos/selection-menu");
  const trigger = page.getByRole("button", { name: /정렬 기준/ });
  const menu = page.getByRole("menu");
  const rows = page.getByRole("listitem");
  await trigger.hover();
  await page.mouse.down();
  const target = page.getByRole("menuitemradio", { name: "높은 금액순" });
  await expect(target).toBeVisible();
  const rect = (await target.boundingBox())!;
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2, {
    steps: 5,
  });
  await expect(target).toBeFocused();
  await expect(rows.first()).toContainText("카페 모아");
  await page.mouse.up();
  await expect(trigger).toHaveAccessibleName("정렬 기준 높은 금액순");
  await expect(menu).toBeHidden();
  await expect(rows).toHaveText([/32,100원/, /10,900원/, /4,500원/, /1,550원/]);
  await trigger.hover();
  await page.mouse.down();
  await expect(target).toBeChecked();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(menu).toBeHidden();
  await expect(trigger).toHaveAccessibleName("정렬 기준 높은 금액순");
});

test("키보드로 메뉴를 탐색하고 선택하거나 취소하면 포커스가 돌아온다", async ({
  page,
}) => {
  await page.goto("/demos/selection-menu");
  const trigger = page.getByRole("button", { name: /정렬 기준/ });
  const items = page.getByRole("menuitemradio");
  await trigger.press("ArrowUp");
  await expect(items.last()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(items.first()).toBeFocused();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("listitem").first()).toContainText("지하철");
  await trigger.press("Space");
  await expect(items.last()).toBeChecked();
  await expect(items.last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(items.first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAccessibleName("정렬 기준 낮은 금액순");
  await trigger.click();
  await page.getByRole("heading", { name: "결제 내역" }).click();
  await expect(page.getByRole("menu")).toBeHidden();
  await trigger.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(trigger).not.toBeFocused();
});

test("화면 가장자리에서 열리는 방향이 바뀌고 긴 항목을 골라도 버튼이 고정된다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 420 });
  await page.goto("/patterns/selection-menu");
  const trigger = page.getByRole("button", { name: /정렬 기준/ });
  const menu = page.getByRole("menu");
  await expect(trigger).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await trigger.evaluate((button) => button.scrollIntoView({ block: "end" }));
  const original = await trigger.boundingBox();
  await trigger.press("Enter");
  await expect(menu).toHaveAttribute("data-side", "top");
  await expect(menu).toBeInViewport({ ratio: 0.99 });
  expect(await trigger.boundingBox()).toEqual(original);
  await trigger.evaluate((button) => button.scrollIntoView({ block: "start" }));
  await expect(menu).toHaveAttribute("data-side", "bottom");
  await expect(menu).toBeInViewport({ ratio: 0.99 });
  const before = await trigger.boundingBox();
  await page.getByRole("menuitemradio", { name: "낮은 금액순" }).click();
  await expect(trigger).toHaveAccessibleName("정렬 기준 낮은 금액순");
  expect(await trigger.boundingBox()).toEqual(before);
  await page.getByRole("tab", { name: "코드", exact: true }).click();
  await page.getByRole("tab", { name: "Styles" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test.describe("좁은 터치 화면", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 600 } });
  test("다크 모드에서 탭으로 선택하고 버튼을 다시 눌러 닫는다", async ({
    page,
  }) => {
    await page.goto("/demos/selection-menu?theme=dark");
    const trigger = page.getByRole("button", { name: /정렬 기준/ });
    await trigger.tap();
    await page.getByRole("menuitemradio", { name: "오래된순" }).tap();
    await expect(page.getByRole("listitem").first()).toContainText("음악 구독");
    await trigger.tap();
    await expect(
      page.getByRole("menuitemradio", { name: "오래된순" }),
    ).toBeChecked();
    await trigger.tap();
    await expect(page.getByRole("menu")).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
});
