import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });

const received = ["카페 메뉴판", "돌잔치 초대장", "빵집 원형 스티커"];
const printing = ["독서 모임 소책자", "치과 명함"];

function column(page: Page, name: string) {
  return page.getByRole("list", { name, exact: true });
}

function titles(page: Page, name: string) {
  return column(page, name).locator(".press-title");
}

function handle(page: Page, title: string) {
  return page.getByRole("button", {
    name: title + " 끌어서 옮기기",
    exact: true,
  });
}

function card(page: Page, id: string) {
  return page.locator(`li[data-card-id="${id}"]`);
}

async function grab(page: Page, title: string) {
  const box = (await handle(page, title).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
}

test("끌어서 다른 열에 놓으면 빈자리를 보여 주고 그 자리에 놓는다", async ({
  page,
}) => {
  await page.goto("/demos/kanban-board");
  const status = page.locator(".kanban-status");
  const last = (await card(page, "card").boundingBox())!;
  await grab(page, "카페 메뉴판");
  await page.mouse.move(last.x + last.width / 2, last.y + last.height + 30, {
    steps: 12,
  });
  await expect(column(page, "인쇄 중").locator(".kanban-slot")).toHaveCount(1);
  await expect(handle(page, "카페 메뉴판")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(status).toHaveText("인쇄 중 열 3번째");
  await expect(titles(page, "접수")).toHaveText(received);
  await page.mouse.up();
  await expect(titles(page, "인쇄 중")).toHaveText([
    ...printing,
    "카페 메뉴판",
  ]);
  await expect(titles(page, "접수")).toHaveText(received.slice(1));
  await expect(status).toHaveText(
    "카페 메뉴판 카드를 인쇄 중 열 3번째에 놓았어요.",
  );
  await expect(handle(page, "카페 메뉴판")).toBeFocused();
  await expect(page.locator(".kanban-slot")).toHaveCount(0);
});

test("같은 열 안에서 끌어 순서를 바꾼다", async ({ page }) => {
  await page.goto("/demos/kanban-board");
  const first = (await card(page, "menu").boundingBox())!;
  await grab(page, "빵집 원형 스티커");
  await page.mouse.move(first.x + first.width / 2, first.y + 4, {
    steps: 10,
  });
  await expect(column(page, "접수").locator(".kanban-slot")).toHaveCount(1);
  await page.mouse.up();
  await expect(titles(page, "접수")).toHaveText([
    received[2],
    received[0],
    received[1],
  ]);
  await expect(page.locator(".kanban-status")).toHaveText(
    "빵집 원형 스티커 카드를 접수 열 1번째에 놓았어요.",
  );
});

test("Space로 들고 방향키로 열과 순서를 고른 뒤 Space로 놓는다", async ({
  page,
}) => {
  await page.goto("/demos/kanban-board");
  const invite = handle(page, "돌잔치 초대장");
  const status = page.locator(".kanban-status");
  await invite.press("Space");
  await expect(invite).toHaveAttribute("aria-pressed", "true");
  await expect(status).toHaveText(
    "돌잔치 초대장 카드를 들었어요. 접수 열 2번째",
  );
  await invite.press("ArrowRight");
  await expect(status).toHaveText("인쇄 중 열 2번째");
  await expect(invite).toBeFocused();
  await invite.press("ArrowDown");
  await expect(status).toHaveText("인쇄 중 열 3번째");
  await invite.press("ArrowUp");
  await expect(status).toHaveText("인쇄 중 열 2번째");
  await invite.press("Space");
  await expect(titles(page, "인쇄 중")).toHaveText([
    printing[0],
    "돌잔치 초대장",
    printing[1],
  ]);
  await expect(titles(page, "접수")).toHaveText([received[0], received[2]]);
  await expect(status).toHaveText(
    "돌잔치 초대장 카드를 인쇄 중 열 2번째에 놓았어요.",
  );
  await expect(invite).toHaveAttribute("aria-pressed", "false");
  await expect(invite).toBeFocused();
});

test("Escape를 누르면 들고 있던 카드를 원래 자리로 돌린다", async ({
  page,
}) => {
  await page.goto("/demos/kanban-board");
  const menu = handle(page, "카페 메뉴판");
  const status = page.locator(".kanban-status");
  await menu.press("Space");
  await menu.press("ArrowRight");
  await menu.press("ArrowRight");
  await expect(status).toHaveText("후가공 열 1번째");
  await expect(titles(page, "후가공")).toHaveText([
    "카페 메뉴판",
    "학원 전단지",
  ]);
  await menu.press("Escape");
  await expect(status).toHaveText(
    "옮기기를 취소했어요. 카페 메뉴판 카드는 접수 열 1번째에 있어요.",
  );
  await expect(titles(page, "접수")).toHaveText(received);
  await expect(titles(page, "후가공")).toHaveText(["학원 전단지"]);
  await expect(menu).toHaveAttribute("aria-pressed", "false");
  await expect(menu).toBeFocused();
});

test("가득 찬 열에는 놓을 수 없다고 알리고 원래 자리로 돌린다", async ({
  page,
}) => {
  await page.goto("/demos/kanban-board");
  const status = page.locator(".kanban-status");
  const invite = handle(page, "돌잔치 초대장");
  await invite.press("Space");
  await invite.press("ArrowRight");
  await invite.press("Space");
  await expect(titles(page, "인쇄 중")).toHaveCount(3);
  await expect(
    page.getByText("최대 3개, 가득 참", { exact: true }),
  ).toBeVisible();

  const sticker = handle(page, "빵집 원형 스티커");
  await sticker.press("Space");
  await sticker.press("ArrowRight");
  await expect(status).toHaveText("인쇄 중 열은 3개까지라 놓을 수 없어요.");
  await expect(page.locator('.kanban-column[data-blocked="true"]')).toHaveCount(
    1,
  );
  await sticker.press("Space");
  await expect(status).toHaveText(
    "인쇄 중 열은 3개까지라 놓을 수 없어요. 원래 자리로 돌려 놓았어요.",
  );
  await expect(titles(page, "인쇄 중")).toHaveText([
    printing[0],
    "돌잔치 초대장",
    printing[1],
  ]);
  await expect(titles(page, "접수")).toHaveText([received[0], received[2]]);

  const full = (await column(page, "인쇄 중").boundingBox())!;
  await grab(page, "카페 메뉴판");
  await page.mouse.move(full.x + full.width / 2, full.y + full.height / 2, {
    steps: 10,
  });
  await expect(
    column(page, "인쇄 중").locator('.kanban-slot[data-blocked="true"]'),
  ).toHaveText("3개까지만 둘 수 있어요");
  await page.mouse.up();
  await expect(titles(page, "인쇄 중")).toHaveCount(3);
  await expect(titles(page, "접수").first()).toHaveText("카페 메뉴판");
  await expect(status).toContainText("원래 자리로 돌려 놓았어요.");
});

test("좁은 화면에서는 보드만 넘기고 옮기기 메뉴로 열을 바꾼다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/demos/kanban-board");
  const board = page.getByRole("group", { name: "인쇄 작업 진행판" });
  const status = page.locator(".kanban-status");
  expect(await board.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
    true,
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await expect(handle(page, "카페 메뉴판")).toHaveCSS("touch-action", "none");

  const trigger = page.getByRole("button", {
    name: "카페 메뉴판 옮기기",
    exact: true,
  });
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("button", { name: "접수 열, 지금 열", exact: true }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await page.getByRole("button", { name: "후가공 열", exact: true }).click();
  await expect(titles(page, "후가공")).toHaveText([
    "학원 전단지",
    "카페 메뉴판",
  ]);
  await expect(status).toHaveText(
    "카페 메뉴판 카드를 후가공 열 2번째로 옮겼어요.",
  );
  await expect(trigger).toBeFocused();
  await expect(trigger).toBeInViewport();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("손잡이를 끌어 보드 끝에 가져가면 열이 가로로 넘어간다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/demos/kanban-board");
  const board = page.getByRole("group", { name: "인쇄 작업 진행판" });
  const bounds = (await board.boundingBox())!;
  await grab(page, "카페 메뉴판");
  await page.mouse.move(bounds.x + bounds.width - 6, bounds.y + 80, {
    steps: 10,
  });
  await expect
    .poll(() => board.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(150);
  await page.mouse.up();
  await expect(titles(page, "접수")).toHaveText(received.slice(1));
  await expect(page.locator(".kanban-status")).toContainText("놓았어요.");
});
