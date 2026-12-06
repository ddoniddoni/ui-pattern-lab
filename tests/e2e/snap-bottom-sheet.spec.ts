import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 375, height: 740 }, reducedMotion: "reduce" });

test("방향키와 손잡이로 세 높이를 바꿔도 시트 아래쪽은 고정된다", async ({
  page,
}) => {
  await page.goto("/demos/snap-bottom-sheet");
  const grip = page.getByRole("button", { name: /시트 높이/ });
  const sheet = page.getByRole("dialog");
  const layer = page.locator(".snap-layer");
  const opacity = () =>
    page
      .locator(".snap-shade")
      .evaluate((el) => Number(getComputedStyle(el).opacity));
  async function checkHeight(height: number) {
    await expect(grip).toHaveAccessibleName(new RegExp(height + "%"));
    const bounds = (await layer.boundingBox())!;
    const current = (await sheet.boundingBox())!;
    expect(
      Math.abs((bounds.height * height) / 100 - current.height),
    ).toBeLessThan(1);
    expect(
      Math.abs(bounds.y + bounds.height - current.y - current.height),
    ).toBeLessThan(1);
  }
  await checkHeight(55);
  const middle = await opacity();
  await grip.press("ArrowDown");
  await checkHeight(25);
  expect(await opacity()).toBeLessThan(middle);
  await grip.press("ArrowUp");
  await checkHeight(55);
  await grip.click();
  await checkHeight(90);
  expect(await opacity()).toBeGreaterThan(middle);
  await page.setViewportSize({ width: 320, height: 500 });
  await checkHeight(90);
  await grip.press("Home");
  await checkHeight(25);
  await grip.press("End");
  await checkHeight(90);
});

test("드래그가 끝나면 가까운 높이에 정착하고 취소하면 원래 높이로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/snap-bottom-sheet");
  const grip = page.getByRole("button", { name: /시트 높이/ });
  const rect = (await grip.boundingBox())!;
  const x = rect.x + rect.width / 2;
  const y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 180, { steps: 6 });
  await expect(page.locator(".snap-layer")).toHaveAttribute(
    "data-dragging",
    "true",
  );
  // 손가락을 멈춘 뒤 놓는 동작과 빠르게 미는 동작을 구분한다.
  await page.waitForTimeout(120);
  await page.mouse.up();
  await expect(grip).toHaveAccessibleName(/25%/);
  const low = (await grip.boundingBox())!;
  await page.mouse.move(x, low.y + 16);
  await page.mouse.down();
  await page.mouse.move(x, low.y - 160, { steps: 5 });
  await grip.dispatchEvent("pointercancel");
  await page.mouse.up();
  await expect(grip).toHaveAccessibleName(/25%/);
  await expect(page.locator(".snap-layer")).toHaveAttribute(
    "data-dragging",
    "false",
  );
});

test("카테고리와 금액을 갱신하고 Esc와 배경 닫기 후 호출 버튼으로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/snap-bottom-sheet");
  const shopping = page
    .getByRole("dialog")
    .getByRole("button", { name: /쇼핑/ });
  await shopping.click();
  const trigger = page.getByRole("button", { name: /현재 쇼핑/ });
  await expect(trigger).toBeFocused();
  await expect(page.locator(".spending-report strong")).toHaveText("215,000원");
  await trigger.press("Enter");
  await expect(page.getByRole("button", { name: /시트 높이/ })).toBeFocused();
  await expect(shopping).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.locator(".snap-shade").click({ position: { x: 20, y: 20 } });
  await expect(trigger).toBeFocused();
});

test("목록 끝까지 탐색한 상태에서 테마를 바꾸고 데모를 초기화한다", async ({
  page,
}) => {
  await page.goto("/patterns/snap-bottom-sheet");
  const frame = page.frameLocator('iframe[title="스냅 바텀 시트 실행 데모"]');
  await frame.owner().scrollIntoViewIfNeeded();
  const grip = frame.getByRole("button", { name: /시트 높이/ });
  await grip.press("End");
  const last = frame.getByRole("button", { name: /도서/ });
  await last.focus();
  await expect(last).toBeInViewport();
  await expect
    .poll(() =>
      frame.locator(".snap-content").evaluate((list) => list.scrollTop),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(frame.locator(".demo-root")).toHaveAttribute(
    "data-demo-theme",
    "dark",
  );
  await expect(grip).toHaveAccessibleName(/90%/);
  await last.click();
  await expect(frame.getByRole("button", { name: /현재 도서/ })).toBeFocused();
  await page.getByRole("button", { name: "초기화" }).click();
  await expect(grip).toHaveAccessibleName(/55%/);
  await expect(
    frame.getByRole("button", { name: /전체/, pressed: true }),
  ).toBeVisible();
  await expect(frame.locator(".demo-root")).toHaveAttribute(
    "data-demo-theme",
    "dark",
  );
});
