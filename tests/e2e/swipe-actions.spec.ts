import { expect, test, type Page } from "@playwright/test";

async function startDrag(page: Page) {
  const row = page.getByRole("button", { name: /주문한 책/ });
  await row.scrollIntoViewIfNeeded();
  const rect = (await row.boundingBox())!;
  const x = rect.x + rect.width * 0.88;
  const y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  return { x, y, width: rect.width };
}

test("짧게 밀면 한 행만 열리고, 바깥을 누르면 닫힌다", async ({ page }) => {
  await page.goto("/demos/swipe-actions");
  const first = page.getByRole("button", { name: /주문한 책/ });
  const second = page.getByRole("button", { name: /1,200P/ });
  const { x, y } = await startDrag(page);
  await page.mouse.move(x - 60, y, { steps: 6 });
  await page.mouse.up();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("button", { name: "배송 완료 보관" }),
  ).toBeEnabled();
  await second.click();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("heading", { name: /새 알림/ }).click();
  await expect(second).toHaveAttribute("aria-expanded", "false");
});

test("길게 민 뒤 돌아오면 취소하고 놓으면 보관하고 되돌릴 수 있다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/demos/swipe-actions?theme=dark");
  const row = page.getByRole("button", { name: /주문한 책/ });
  const heading = page.getByRole("heading", { name: /새 알림/ });
  await expect(row).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const before = await heading.boundingBox();
  const { x, y, width } = await startDrag(page);
  await page.mouse.move(x - width * 0.75, y, { steps: 6 });
  await expect(page.getByText("놓으면 보관")).toBeVisible();
  await page.mouse.move(x - 12, y, { steps: 3 });
  await page.mouse.up();
  await expect(row).toHaveAttribute("aria-expanded", "false");
  await expect(heading).toHaveText("새 알림 3");
  await startDrag(page);
  await page.mouse.move(x - width * 0.75, y, { steps: 6 });
  await page.mouse.up();
  await expect(heading).toHaveText("새 알림 2");
  const undo = page.getByRole("button", { name: "되돌리기" });
  await expect(undo).toBeFocused();
  await expect(page.getByRole("status")).toContainText("배송 완료");
  expect(await heading.boundingBox()).toEqual(before);
  await undo.click();
  await expect(row).toBeFocused();
  await expect(heading).toHaveText("새 알림 3");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test("키보드로 보관을 취소하고 연속 보관한 알림을 원래 순서로 복원한다", async ({
  page,
}) => {
  await page.goto("/demos/swipe-actions");
  const first = page.getByRole("button", { name: /주문한 책/ });
  await first.press("ArrowLeft");
  await expect(
    page.getByRole("button", { name: "배송 완료 보관" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  const titles = ["포인트 적립", "배송 완료", "자동이체 예정"];
  for (const title of titles) {
    await page.getByRole("button", { name: new RegExp(title) }).press("Enter");
    await expect(
      page.getByRole("button", { name: title + " 보관" }),
    ).toBeFocused();
    await page.keyboard.press("Space");
  }
  await expect(page.getByText("모든 알림을 보관했어요")).toBeVisible();
  for (const title of titles.reverse()) {
    await page.getByRole("button", { name: "되돌리기" }).press("Enter");
    await expect(
      page.getByRole("button", { name: new RegExp(title) }),
    ).toBeFocused();
  }
  await expect(
    page.getByRole("list", { name: "새 알림" }).getByRole("button"),
  ).toHaveText([/배송 완료/, /포인트 적립/, /자동이체 예정/]);
});

test.describe("터치로 알림 정리", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 760 } });
  test("탭으로 보관하고 테마를 바꾼 뒤 초기화한다", async ({ page }) => {
    await page.goto("/patterns/swipe-actions");
    await page.getByRole("button", { name: /주문한 책/ }).tap();
    await page.getByRole("button", { name: "배송 완료 보관" }).tap();
    await page.getByRole("button", { name: "다크", exact: true }).tap();
    const heading = page.getByRole("heading", { name: /새 알림/ });
    await expect(heading).toHaveText("새 알림 2");
    await page.getByRole("button", { name: "초기화" }).tap();
    await expect(heading).toHaveText("새 알림 3");
    await expect(page.getByRole("button", { name: "되돌리기" })).toHaveCount(0);
  });
});
