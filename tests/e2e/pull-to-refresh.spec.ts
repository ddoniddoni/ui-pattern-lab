import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 375, height: 730 }, reducedMotion: "reduce" });

async function start(page: Page) {
  const list = page.getByRole("region", { name: "포인트 내역" });
  const bounds = (await list.boundingBox())!;
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + 78;
  await page.mouse.move(x, y);
  await page.mouse.down();
  return (distance: number, dx = 0) =>
    page.mouse.move(x + dx, y + distance, { steps: 5 });
}

test("기준선 통과 후 놓으면 새 내역 한 건과 잔액이 함께 갱신된다", async ({
  page,
}) => {
  await page.goto("/demos/pull-to-refresh");
  const status = page.getByRole("status");
  const balance = page.locator(".rewards-balance strong");
  const before = await balance.boundingBox();
  const symbol = page.locator(".refresh-symbol");
  const origin = (await symbol.boundingBox())!;
  const pull = await start(page);
  await pull(44);
  await expect(status).toHaveText("조금 더 당겨주세요");
  await pull(105);
  await expect(status).toHaveText("놓으면 새로고침");
  expect((await symbol.boundingBox())!.x).toEqual(origin.x);
  await expect(balance).toHaveText("12,480 P");
  await page.mouse.up();
  await expect(status).toHaveText("새로고침 중");
  await expect(
    page.getByRole("button", { name: "새로고침", exact: true }),
  ).toBeDisabled();
  await expect(status).toHaveText("새로고침 완료");
  await expect(balance).toHaveText("12,600 P");
  expect(await balance.boundingBox()).toEqual(before);
  const items = page.locator(".rewards-list li");
  await expect(items).toHaveCount(10);
  await expect(items.first()).toContainText("행운의 포인트");
  await expect(items.nth(1)).toContainText("오늘의 출석");
  await expect(items.nth(1)).toContainText("5분 전");
});

test("짧게 당기거나 도중에 되돌리고 취소하면 새로고침하지 않는다", async ({
  page,
}) => {
  await page.goto("/demos/pull-to-refresh");
  const status = page.getByRole("status");
  const idle = "아래로 당겨 새로고침";
  const short = await start(page);
  await short(43);
  await page.mouse.up();
  await expect(status).toHaveText(idle);
  const retreat = await start(page);
  await retreat(126);
  await expect(status).toHaveText("놓으면 새로고침");
  await retreat(30);
  await page.mouse.up();
  await expect(status).toHaveText(idle);
  const cancel = await start(page);
  await cancel(130);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(status).toHaveText(idle);
  const across = await start(page);
  await across(20, 80);
  await across(125, 90);
  await page.mouse.up();
  await expect(status).toHaveText(idle);
  await expect(page.locator(".rewards-balance strong")).toHaveText("12,480 P");
});

test("목록 중간에서 시작한 드래그는 새로고침을 실행하지 않는다", async ({
  page,
}) => {
  await page.goto("/demos/pull-to-refresh");
  const list = page.getByRole("region", { name: "포인트 내역" });
  await list.evaluate((el) => (el.scrollTop = 128));
  await expect
    .poll(() => list.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  const pull = await start(page);
  await pull(120);
  await page.mouse.up();
  await expect(page.getByRole("status")).toHaveText("아래로 당겨 새로고침");
  await expect(page.locator(".rewards-list li").first()).toContainText(
    "오늘의 출석",
  );
});

test("키보드 중복 요청을 막고 테마 변경과 초기화를 구분한다", async ({
  page,
}) => {
  await page.goto("/patterns/pull-to-refresh");
  const frame = page.frameLocator('iframe[title="당겨서 새로고침 실행 데모"]');
  const refresh = frame.getByRole("button", { name: "새로고침", exact: true });
  const balance = frame.locator(".rewards-balance strong");
  await refresh.press("Enter");
  await refresh.press("Space");
  await expect(balance).toHaveText("12,600 P");
  await expect(refresh).toBeFocused();
  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(frame.locator(".demo-root")).toHaveAttribute(
    "data-demo-theme",
    "dark",
  );
  await expect(balance).toHaveText("12,600 P");
  await refresh.click();
  await expect(frame.getByRole("status")).toHaveText("새로고침 중");
  await page.getByRole("button", { name: "초기화" }).click();
  await expect(balance).toHaveText("12,480 P");
  await expect(frame.getByRole("status")).toHaveText("아래로 당겨 새로고침");
  await expect(frame.locator(".demo-root")).toHaveAttribute(
    "data-demo-theme",
    "dark",
  );
});
