import { expect, test, type Page } from "@playwright/test";

function nav(page: Page) {
  return page.getByRole("navigation", { name: "작업 관리 메뉴", exact: true });
}

function toggle(page: Page) {
  return page.getByRole("button", { name: "사이드바", exact: true });
}

function link(page: Page, name: string) {
  return nav(page).getByRole("link", { name, exact: true });
}

function heading(page: Page, name: string) {
  return page.getByRole("heading", { level: 2, name, exact: true });
}

// 접힌 상태에서 링크 옆에 뜨는 이름표. 화면 읽기 도구에는 숨겨 두었다.
function tipOf(page: Page, name: string) {
  return page
    .locator(".sidebar-item")
    .filter({ has: page.getByRole("link", { name, exact: true }) })
    .locator(".sidebar-tip");
}

async function width(page: Page, selector: string) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error("요소가 화면에 없어요.");
  return Math.round(box.width);
}

function pageWidth(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth);
}

test.beforeEach(async ({ page }) => {
  // 폭과 서랍 전환을 바로 끝내 위치를 잴 수 있게 한다.
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("접기 버튼으로 아이콘 줄과 펼친 메뉴를 오가며 이름과 현재 표시를 유지한다", async ({
  page,
}) => {
  await page.goto("/demos/collapsible-sidebar");
  const button = toggle(page);
  const status = page.locator(".sidebar-status");
  const active = link(page, "진행 중");
  const orders = nav(page).getByRole("button", { name: "주문", exact: true });

  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(button).toHaveAttribute("aria-keyshortcuts", "[");
  await expect(active).toHaveAttribute("aria-current", "page");
  await expect(nav(page).locator('[aria-current="page"]')).toHaveCount(1);
  await expect(orders).toHaveAttribute("aria-expanded", "true");
  expect(await width(page, ".sidebar-panel")).toBe(232);
  const before = await width(page, ".sidebar-main");

  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(status).toHaveText("사이드바를 접었어요.");
  await expect.poll(() => width(page, ".sidebar-panel")).toBe(72);
  // 본문은 사이드바가 줄어든 만큼(232px에서 72px) 넓어진다.
  const after = await width(page, ".sidebar-main");
  expect(Math.abs(after - before - 160)).toBeLessThanOrEqual(1);

  // 이름은 화면에서만 숨기고 링크 이름으로 남긴다.
  const dashboard = link(page, "대시보드");
  await expect(dashboard).toBeVisible();
  await expect(dashboard.locator(".sidebar-label")).toHaveCSS(
    "clip-path",
    "inset(50%)",
  );
  // 하위 메뉴는 옆 메뉴로 바뀌어 닫히고, 현재 화면을 품은 주문 버튼이 표시된다.
  await expect(orders).toHaveAttribute("aria-expanded", "false");
  await expect(orders).toHaveAttribute("data-has-current", "true");
  await expect(active).toBeHidden();

  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(status).toHaveText("사이드바를 펼쳤어요.");
  await expect.poll(() => width(page, ".sidebar-panel")).toBe(232);
  await expect(active).toBeVisible();

  // 링크는 주소를 바꾸지 않고 화면 상태만 바꾼다.
  await link(page, "시안").click();
  await expect(heading(page, "시안")).toBeVisible();
  await expect(link(page, "시안")).toHaveAttribute("aria-current", "page");
  await expect(active).not.toHaveAttribute("aria-current");
  await expect(orders).not.toHaveAttribute("data-has-current");
  await expect(status).toHaveText("시안 화면을 열었어요.");
  expect(new URL(page.url()).hash).toBe("");
});

test("[ 키는 데모 안에 포커스가 있을 때만 듣고 검색칸에서는 글자로 둔다", async ({
  page,
}) => {
  await page.goto("/patterns/collapsible-sidebar");
  const button = toggle(page);
  const dashboard = link(page, "대시보드");
  const orders = nav(page).getByRole("button", { name: "주문", exact: true });
  await expect(button).toBeVisible();

  // 데모 밖의 초기화 버튼에 포커스가 있으면 무시한다.
  await page.getByRole("button", { name: "초기화", exact: true }).focus();
  await page.keyboard.press("[");
  await expect(button).toHaveAttribute("aria-expanded", "true");

  await dashboard.focus();
  await page.keyboard.press("[");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(dashboard).toBeFocused();
  await page.keyboard.press("[");
  await expect(button).toHaveAttribute("aria-expanded", "true");

  // 펼친 하위 메뉴 안에서 접으면 포커스를 상위 버튼으로 옮긴다.
  await link(page, "완료").focus();
  await page.keyboard.press("[");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(orders).toBeFocused();
  await page.keyboard.press("[");
  await expect(button).toHaveAttribute("aria-expanded", "true");

  const search = page.getByRole("searchbox", {
    name: "작업 검색",
    exact: true,
  });
  await search.focus();
  await page.keyboard.press("[");
  await expect(search).toHaveValue("[");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".sidebar-empty")).toHaveText(
    "‘[’에 맞는 작업이 없어요.",
  );
  await search.fill("포스터");
  await expect(page.locator(".sidebar-row")).toHaveCount(1);
});

test("접힌 상태에서 이름표는 포인터와 포커스에서 보이고 하위 메뉴는 옆에 뜬다", async ({
  page,
}) => {
  await page.goto("/demos/collapsible-sidebar");
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
  const dashboard = link(page, "대시보드");
  const orders = nav(page).getByRole("button", { name: "주문", exact: true });
  const ordersTip = page
    .locator(".sidebar-item")
    .filter({ has: page.getByRole("button", { name: "주문", exact: true }) })
    .locator(".sidebar-tip");
  const flyout = page.locator('[data-sidebar-sub="orders"]');
  const active = link(page, "진행 중");
  const done = link(page, "완료");

  await expect(tipOf(page, "대시보드")).toBeHidden();
  await dashboard.hover();
  await expect(tipOf(page, "대시보드")).toBeVisible();
  await expect(tipOf(page, "대시보드")).toHaveText("대시보드");
  await expect(tipOf(page, "대시보드")).toHaveAttribute("aria-hidden", "true");
  const panel = await page.locator(".sidebar-panel").boundingBox();
  const tip = await tipOf(page, "대시보드").boundingBox();
  expect(tip!.x).toBeGreaterThanOrEqual(panel!.x + panel!.width);
  await page.keyboard.press("Escape");
  await expect(tipOf(page, "대시보드")).toBeHidden();

  // 키보드 포커스에서도 이름표가 보인다.
  await page.locator(".sidebar-content h2").hover();
  await toggle(page).focus();
  await page.keyboard.press("Tab");
  await expect(dashboard).toBeFocused();
  await expect(tipOf(page, "대시보드")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(orders).toBeFocused();
  await expect(ordersTip).toBeVisible();
  await expect(ordersTip).toHaveText("주문");

  await page.keyboard.press("Enter");
  await expect(orders).toHaveAttribute("aria-expanded", "true");
  await expect(flyout).toBeVisible();
  await expect(ordersTip).toHaveCount(0);
  await expect(active).toBeFocused();
  await expect(active).toHaveAttribute("aria-current", "page");
  const box = await flyout.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(panel!.x + panel!.width);
  await page.keyboard.press("ArrowDown");
  await expect(done).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(active).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(flyout).toBeHidden();
  await expect(orders).toBeFocused();

  // 포인터로 열어 고르면 옆 메뉴를 닫고 주문 버튼으로 돌아온다.
  await orders.click();
  await expect(active).toBeFocused();
  await done.click();
  await expect(flyout).toBeHidden();
  await expect(orders).toBeFocused();
  await expect(heading(page, "완료한 주문")).toBeVisible();

  // 바깥을 누르면 닫는다.
  await orders.click();
  await expect(flyout).toBeVisible();
  await heading(page, "완료한 주문").click();
  await expect(flyout).toBeHidden();

  await toggle(page).click();
  await expect(done).toBeVisible();
  await expect(done).toHaveAttribute("aria-current", "page");
});

test("좁은 영역에서는 메뉴 버튼으로 서랍을 열고 Escape로 닫으면 메뉴 버튼으로 돌아간다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto("/demos/collapsible-sidebar");
  const menuButton = page.locator(".sidebar-menu");
  const main = page.locator(".sidebar-main");
  const drawer = page.getByRole("dialog", {
    name: "작업 관리 메뉴",
    exact: true,
  });

  await expect(menuButton).toBeVisible();
  await expect(menuButton).toHaveAccessibleName("메뉴");
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  await expect(toggle(page)).toBeHidden();
  await expect(link(page, "대시보드")).toBeHidden();
  expect((await menuButton.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await menuButton.click();
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute("aria-modal", "true");
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await expect(main).toHaveAttribute("inert", "");
  const active = drawer.getByRole("link", { name: "진행 중", exact: true });
  await expect(active).toBeFocused();
  // 서랍에서는 접힘과 상관없이 이름을 모두 보여 준다.
  await expect(drawer.getByText("대시보드", { exact: true })).toBeVisible();

  // Tab은 서랍 안에서 돈다.
  const settings = drawer.getByRole("link", { name: "설정", exact: true });
  const close = drawer.getByRole("button", { name: "메뉴 닫기", exact: true });
  await settings.focus();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(settings).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(menuButton).toBeFocused();
  await expect(main).not.toHaveAttribute("inert");
  await expect(link(page, "대시보드")).toBeHidden();

  // 서랍 모드에서는 [ 키가 아무것도 바꾸지 않는다.
  await page.keyboard.press("[");
  await expect(drawer).toHaveCount(0);
  await expect(page.locator(".sidebar-toggle")).toHaveAttribute(
    "aria-expanded",
    "true",
  );

  // 어두운 바깥을 누르거나 닫기 버튼을 눌러도 닫고 메뉴 버튼으로 돌아간다.
  await menuButton.click();
  await expect(drawer).toBeVisible();
  const shell = await page.locator(".sidebar-shell").boundingBox();
  await page.mouse.click(
    shell!.x + shell!.width - 20,
    shell!.y + shell!.height / 2,
  );
  await expect(drawer).toHaveCount(0);
  await expect(menuButton).toBeFocused();

  await menuButton.click();
  await close.click();
  await expect(drawer).toHaveCount(0);
  await expect(menuButton).toBeFocused();

  // 링크를 고르면 화면을 바꾸고 서랍을 닫는다.
  await menuButton.click();
  await drawer.getByRole("link", { name: "거래처", exact: true }).click();
  await expect(drawer).toHaveCount(0);
  await expect(heading(page, "거래처")).toBeVisible();
  await expect(menuButton).toBeFocused();

  // 영역이 넓어지면 서랍을 닫고 사이드바로 돌아간다.
  await menuButton.click();
  await expect(drawer).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(toggle(page)).toBeVisible();
  await expect(menuButton).toBeHidden();
  await expect(main).not.toHaveAttribute("inert");
  await expect(link(page, "거래처")).toHaveAttribute("aria-current", "page");
});

test("320px 상세 화면에서 가로로 넘치지 않고 서랍이 데모 안에 열린다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/patterns/collapsible-sidebar");
  const viewport = page.locator(".demo-viewport");
  const menuButton = viewport.locator(".sidebar-menu");
  await expect(menuButton).toBeVisible();
  expect(await pageWidth(page)).toBeLessThanOrEqual(320);

  await menuButton.click();
  const drawer = page.getByRole("dialog", {
    name: "작업 관리 메뉴",
    exact: true,
  });
  await expect(drawer).toBeVisible();
  const outer = await viewport.boundingBox();
  const inner = await drawer.boundingBox();
  expect(inner!.x).toBeGreaterThanOrEqual(outer!.x);
  expect(inner!.x + inner!.width).toBeLessThanOrEqual(outer!.x + outer!.width);
  expect(await pageWidth(page)).toBeLessThanOrEqual(320);
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(menuButton).toBeFocused();
});
