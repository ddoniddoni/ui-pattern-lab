import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 320, height: 650 }, reducedMotion: "reduce" });

async function openDemo(page: Page) {
  await page.clock.install({ time: new Date("2026-12-07T00:00:00Z") });
  await page.goto("/demos/hold-to-confirm");
  const target = page.getByRole("button", {
    name: "5만 원 모으기",
    exact: true,
  });
  await expect(target).toBeVisible();
  await page.clock.pauseAt(new Date("2026-12-07T00:01:00Z"));
  return target;
}

test("1.5초를 채운 순간 한 번만 확정하고 버튼 위치를 유지한다", async ({
  page,
}) => {
  const target = await openDemo(page);
  const total = page.locator(".savings-total strong");
  const initial = await target.boundingBox();
  await target.hover();
  await page.mouse.down();
  await page.clock.fastForward(1499);
  await expect(total).toHaveText("450,000원");
  await expect(page.getByRole("status")).toHaveText("지금 손을 떼면 취소돼요");
  expect(await target.boundingBox()).toEqual(initial);
  await page.clock.fastForward(1);
  const done = page.getByRole("button", { name: "확정 완료" });
  await expect(done).toBeDisabled();
  expect(await done.boundingBox()).toEqual(initial);
  await page.clock.fastForward(4000);
  await page.mouse.up();
  await expect(total).toHaveText("500,000원");
  await expect(page.locator(".savings-total span")).toHaveText("50%");
  await page.getByRole("button", { name: "다시 체험하기" }).click();
  await expect(target).toBeFocused();
  await expect(total).toHaveText("450,000원");
});

test("일찍 놓거나 밖으로 나갔다 돌아오거나 포인터가 취소되면 잔액이 유지된다", async ({
  page,
}) => {
  const target = await openDemo(page);
  await target.hover();
  await page.mouse.down();
  await page.clock.fastForward(1499);
  await page.mouse.up();
  await page.clock.fastForward(2000);
  await expect(page.getByRole("status")).toContainText("취소됐어요");
  await page.mouse.down();
  await page.mouse.move(1, 1);
  await target.hover();
  await page.clock.fastForward(2000);
  await page.mouse.up();
  await expect(page.getByRole("status")).toContainText("취소됐어요");
  await page.mouse.down();
  await target.dispatchEvent("pointercancel");
  await page.clock.fastForward(2000);
  await page.mouse.up();
  await expect(page.locator(".savings-total strong")).toHaveText("450,000원");
});

test("키를 오래 누르면 확정하고 Escape와 포커스 이동은 취소한다", async ({
  page,
}) => {
  const target = await openDemo(page);
  await target.focus();
  await page.keyboard.down("Space");
  await page.clock.fastForward(500);
  await page.keyboard.press("Escape");
  await page.keyboard.up("Space");
  await page.clock.fastForward(1800);
  await expect(page.getByRole("status")).toContainText("취소됐어요");
  await page.keyboard.down("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.up("Enter");
  await page.clock.fastForward(1800);
  await expect(page.locator(".savings-total strong")).toHaveText("450,000원");
  await target.focus();
  await page.keyboard.down("Enter");
  await page.clock.fastForward(800);
  await page.keyboard.down("Enter");
  await page.clock.fastForward(700);
  await page.keyboard.up("Enter");
  await expect(page.locator(".savings-total strong")).toHaveText("500,000원");
  await page.getByRole("button", { name: "다시 체험하기" }).click();
  await page.keyboard.down("Space");
  await page.clock.fastForward(1500);
  await page.keyboard.up("Space");
  await expect(page.getByRole("button", { name: "확정 완료" })).toBeVisible();
});

test("창을 벗어나면 취소하고 보조 기술의 클릭은 확인 단계로 연결한다", async ({
  page,
}) => {
  const target = await openDemo(page);
  await target.hover();
  await page.mouse.down();
  await page.clock.fastForward(750);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.clock.fastForward(1500);
  await page.mouse.up();
  await expect(page.getByRole("status")).toContainText("취소됐어요");
  await target.evaluate((button: HTMLButtonElement) => button.click());
  await page.clock.fastForward(30000);
  await expect(page.locator(".savings-total strong")).toHaveText("450,000원");
  const confirm = page.getByRole("button", { name: "5만 원 모으기 확정" });
  await confirm.evaluate((button: HTMLButtonElement) => button.click());
  await expect(page.locator(".savings-total strong")).toHaveText("500,000원");
});

test("두 단계 확인에는 시간 제한이 없고 테마 전환과 초기화를 지원한다", async ({
  page,
}) => {
  await page.goto("/patterns/hold-to-confirm");
  const alternative = page.getByRole("button", { name: "두 단계로 확인" });
  await alternative.click();
  const review = page.getByRole("button", { name: "5만 원 모으기 확정" });
  await expect(review).toBeFocused();
  await review.press("Escape");
  await expect(alternative).toBeVisible();
  await alternative.click();
  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(page.locator(".demo-root")).toHaveAttribute(
    "data-demo-theme",
    "dark",
  );
  await expect(page.locator(".savings-total strong")).toHaveText("450,000원");
  await review.press("Enter");
  await expect(page.locator(".savings-total strong")).toHaveText("500,000원");
  await page.getByRole("button", { name: "초기화" }).click();
  await expect(page.locator(".savings-total strong")).toHaveText("450,000원");
  await expect(alternative).toBeVisible();
  await expect(page.locator(".demo-root")).toHaveAttribute(
    "data-demo-theme",
    "dark",
  );
});
