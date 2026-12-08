import { expect, test, type Page } from "@playwright/test";

function nav(page: Page) {
  return page.getByRole("navigation", { name: "인쇄소 주요 화면" });
}

function tab(page: Page, name: string) {
  return nav(page).getByRole("link", { name, exact: true });
}

function view(page: Page) {
  return page.locator(".bnav-view");
}

function status(page: Page) {
  return page.locator('.bnav [role="status"]');
}

function scrollTop(page: Page) {
  return view(page).evaluate((element) => element.scrollTop);
}

async function scrollTo(page: Page, top: number) {
  await view(page).evaluate((element, y) => element.scrollTo(0, y), top);
  await expect.poll(() => scrollTop(page)).toBe(top);
  // 스크롤 이벤트 처리가 끝날 때까지 두 프레임을 기다린다.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("탭을 누르면 현재 표시와 화면이 바뀌고 주소와 방문 기록은 그대로다", async ({
  page,
}) => {
  await page.goto("/demos/bottom-navigation");
  const url = page.url();
  const visits = await page.evaluate(() => history.length);
  const alerts = nav(page).getByRole("link", {
    name: "알림, 새 알림 3개",
    exact: true,
  });
  await expect(nav(page).getByRole("link")).toHaveCount(4);
  await expect(tab(page, "홈")).toHaveAttribute("aria-current", "page");
  await expect(alerts).toHaveAttribute("href", "#알림");
  await expect(
    page.getByRole("region", { name: "홈 화면", exact: true }),
  ).toBeVisible();

  await tab(page, "주문").click();
  await expect(tab(page, "주문")).toHaveAttribute("aria-current", "page");
  await expect(tab(page, "홈")).not.toHaveAttribute("aria-current");
  await expect(
    page.getByRole("heading", { name: "주문", level: 2, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "주문 화면", exact: true }),
  ).toBeVisible();
  await expect(status(page)).toHaveText("주문 화면");

  await alerts.focus();
  await page.keyboard.press("Enter");
  await expect(alerts).toHaveAttribute("aria-current", "page");
  await expect(alerts).toBeFocused();
  await expect(status(page)).toHaveText("알림 화면");
  const readAll = page.getByRole("button", { name: "모두 읽음", exact: true });
  await readAll.click();
  await expect(tab(page, "알림")).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".bnav-badge")).toHaveCount(0);
  await expect(readAll).toHaveAttribute("aria-disabled", "true");

  await tab(page, "홈").click();
  await page.getByRole("button", { name: "주문 보기", exact: true }).click();
  await expect(tab(page, "주문")).toHaveAttribute("aria-current", "page");

  expect(page.url()).toBe(url);
  expect(await page.evaluate(() => history.length)).toBe(visits);
});

test("화면마다 스크롤 위치를 기억하고 같은 탭을 다시 누르면 맨 위로 간다", async ({
  page,
}) => {
  await page.goto("/demos/bottom-navigation");
  await scrollTo(page, 360);

  await tab(page, "주문").click();
  await expect.poll(() => scrollTop(page)).toBe(0);
  await scrollTo(page, 240);

  await tab(page, "홈").click();
  await expect(tab(page, "홈")).toHaveAttribute("aria-current", "page");
  await expect.poll(() => scrollTop(page)).toBe(360);

  await tab(page, "주문").click();
  await expect.poll(() => scrollTop(page)).toBe(240);
  await tab(page, "주문").click();
  await expect.poll(() => scrollTop(page)).toBe(0);
  await expect(tab(page, "주문")).toHaveAttribute("aria-current", "page");
  await expect(status(page)).toHaveText("주문 맨 위로 이동");

  await tab(page, "홈").click();
  await expect.poll(() => scrollTop(page)).toBe(360);
});

test("아래로 스크롤하면 탭 바를 숨기고 위로 올리거나 초점이 들어오면 다시 보인다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/demos/bottom-navigation");
  const bar = nav(page);
  const phone = (await page.locator(".bnav-demo-phone").boundingBox())!;
  const bottom = phone.y + phone.height;
  await expect(bar).toHaveAttribute("data-hidden", "false");

  await scrollTo(page, 300);
  await expect(bar).toHaveAttribute("data-hidden", "true");
  await expect
    .poll(async () => (await bar.boundingBox())!.y)
    .toBeGreaterThanOrEqual(bottom - 1);

  await scrollTo(page, 200);
  await expect(bar).toHaveAttribute("data-hidden", "false");
  await expect
    .poll(async () => {
      const box = (await bar.boundingBox())!;
      return box.y + box.height;
    })
    .toBeLessThanOrEqual(bottom);

  await scrollTo(page, 360);
  await expect(bar).toHaveAttribute("data-hidden", "true");
  const toggle = page.getByRole("switch", {
    name: "스크롤하면 탭 바 숨기기",
    exact: true,
  });
  await toggle.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(tab(page, "내 정보")).toBeFocused();
  await expect(bar).toHaveAttribute("data-hidden", "false");
  expect(await scrollTop(page)).toBe(360);

  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await scrollTo(page, 0);
  await scrollTo(page, 300);
  await expect(bar).toHaveAttribute("data-hidden", "false");
});

test("동작 줄이기에서는 스크롤해도 탭 바를 숨기지 않는다", async ({ page }) => {
  await page.goto("/demos/bottom-navigation");
  const bar = nav(page);
  const phone = (await page.locator(".bnav-demo-phone").boundingBox())!;
  await expect(
    page.getByRole("switch", { name: "스크롤하면 탭 바 숨기기", exact: true }),
  ).toBeChecked();

  await scrollTo(page, 300);
  await expect(bar).toHaveAttribute("data-hidden", "false");
  const box = (await bar.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(phone.y + phone.height);
  await tab(page, "주문").click();
  await expect(tab(page, "주문")).toHaveAttribute("aria-current", "page");
});

test("320px 상세 화면에서 넘침 없이 44px 터치 영역을 지키고 주소를 바꾸지 않는다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/patterns/bottom-navigation");
  const url = page.url();
  const links = nav(page).getByRole("link");
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    const box = (await link.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await tab(page, "내 정보").click();
  await expect(tab(page, "내 정보")).toHaveAttribute("aria-current", "page");
  expect(page.url()).toBe(url);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
