import { expect, test, type Locator, type Page } from "@playwright/test";

const delay = 600;
const start = new Date("2026-12-08T00:00:00Z").getTime();

function parts(page: Page) {
  const root = page.locator(".load-more");
  const list = page.getByRole("list", {
    name: "물안개 산장 후기",
    exact: true,
  });
  return {
    list,
    items: list.getByRole("listitem"),
    scroller: root.locator(".load-more-scroll"),
    count: root.locator(".load-more-count"),
    // 불러오는 중과 다시 시도로 이름이 바뀌어도 같은 버튼이다.
    button: root.locator(".load-more-button"),
    more: page.getByRole("button", { name: "후기 더 보기", exact: true }),
    retry: page.getByRole("button", { name: "다시 시도", exact: true }),
    auto: page.getByRole("button", { name: "자동 불러오기", exact: true }),
    end: root.locator(".load-more-end"),
    error: root.locator(".load-more-error"),
    status: root.getByRole("status"),
  };
}

// 시계가 흐르는 동안 첫 화면을 그리고 하이드레이션을 마친 뒤 시계를 멈춘다.
// 이후 0.6초 지연은 runFor로만 흐른다.
async function openDemo(page: Page) {
  await page.clock.install({ time: start });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/load-more-list");
  const view = parts(page);
  await expect(view.items).toHaveCount(20);
  // 하이드레이션이 끝나 버튼에 React 처리기가 붙을 때까지 기다린다.
  const hydrated = () =>
    view.auto.evaluate((element) =>
      Object.keys(element).some((key) => key.startsWith("__reactProps")),
    );
  await expect.poll(hydrated).toBe(true);
  await page.clock.pauseAt(start + 60_000);
  return view;
}

function scrollTop(scroller: Locator) {
  return scroller.evaluate((element) => element.scrollTop);
}

// 두 번 연달아 잰 스크롤 위치가 같으면 스크롤이 끝난 것으로 본다.
async function waitForScrollEnd(scroller: Locator) {
  let last = -1;
  await expect
    .poll(
      async () => {
        const top = await scrollTop(scroller);
        const still = top === last;
        last = top;
        return still;
      },
      { intervals: [100] },
    )
    .toBe(true);
}

async function scrollToBottom(scroller: Locator) {
  await scroller.evaluate((element) =>
    element.scrollTo({ top: element.scrollHeight, behavior: "instant" }),
  );
  await waitForScrollEnd(scroller);
}

test("더 보기를 누르면 진행 표시 뒤 10개가 붙고 첫 새 후기로 포커스를 옮긴다", async ({
  page,
}) => {
  const { list, items, count, button, more, end, status } =
    await openDemo(page);
  await expect(count).toHaveText("40개 중 20개");
  await expect(list).toHaveAttribute("aria-busy", "false");
  await expect(status).toHaveText("");

  await more.click();
  await expect(button).toHaveText("불러오는 중…");
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button).toBeFocused();
  await expect(list).toHaveAttribute("aria-busy", "true");
  await expect(items).toHaveCount(20);

  await page.clock.runFor(delay);
  await expect(items).toHaveCount(30);
  await expect(items.nth(20)).toBeFocused();
  await expect(list).toHaveAttribute("aria-busy", "false");
  await expect(count).toHaveText("40개 중 30개");
  await expect(status).toHaveText("후기 10개를 더 불러왔어요, 40개 중 30개.");
  await expect(more).not.toHaveAttribute("aria-disabled", "true");

  await more.click();
  await page.clock.runFor(delay);
  await expect(items).toHaveCount(40);
  await expect(items.nth(30)).toBeFocused();
  await expect(button).toHaveCount(0);
  await expect(end).toHaveText("후기 40개를 모두 봤어요");
  await expect(count).toHaveText("40개 중 40개");
  await expect(status).toHaveText(
    "후기 10개를 더 불러왔어요, 40개 중 40개. 후기 40개를 모두 봤어요.",
  );
});

test("불러오기에 실패하면 목록을 그대로 두고 다시 시도로 이어 간다", async ({
  page,
}) => {
  const view = await openDemo(page);
  const failOnce = page.getByRole("checkbox", {
    name: "다음 불러오기 한 번 실패",
  });
  await failOnce.check();
  await view.more.click();
  await page.clock.runFor(delay);
  await expect(view.items).toHaveCount(20);
  await expect(view.retry).toBeFocused();
  await expect(view.retry).toHaveAccessibleDescription(
    "후기 불러오기에 실패했어요.",
  );
  await expect(view.error).toHaveText("후기 불러오기에 실패했어요.");
  await expect(view.status).toHaveText(
    "후기 불러오기에 실패했어요. 다시 시도를 눌러 주세요.",
  );
  await expect(view.count).toHaveText("40개 중 20개");
  await expect(failOnce).not.toBeChecked();

  await view.retry.click();
  await expect(view.button).toHaveText("불러오는 중…");
  await expect(view.error).toHaveText("");
  await expect(view.status).toHaveText("");
  await page.clock.runFor(delay);
  await expect(view.items).toHaveCount(30);
  await expect(view.items.nth(20)).toBeFocused();
  await expect(view.status).toHaveText(
    "후기 10개를 더 불러왔어요, 40개 중 30개.",
  );

  // 지연을 끄면 기다리지 않고 바로 붙는다.
  await page.getByRole("checkbox", { name: "0.6초 지연" }).uncheck();
  await view.more.click();
  await expect(view.items).toHaveCount(40);
  await expect(view.items.nth(30)).toBeFocused();
  await expect(view.end).toBeVisible();
});

test("자동 불러오기를 켜면 목록 끝에서 저절로 불러오고 보던 자리를 지킨다", async ({
  page,
}) => {
  const view = await openDemo(page);
  await expect(view.auto).toHaveAttribute("aria-pressed", "false");
  await view.scroller.scrollIntoViewIfNeeded();
  await scrollToBottom(view.scroller);
  // 꺼져 있으면 끝에 닿아도 불러오지 않는다.
  await page.waitForTimeout(300);
  await expect(view.list).toHaveAttribute("aria-busy", "false");
  await expect(view.items).toHaveCount(20);

  // 끝에 있는 채로 켜면 바로 다음 묶음을 부른다.
  await view.auto.click();
  await expect(view.auto).toHaveAttribute("aria-pressed", "true");
  await expect(view.list).toHaveAttribute("aria-busy", "true");
  const top = await scrollTop(view.scroller);
  await page.clock.runFor(delay);
  await expect(view.items).toHaveCount(30);
  await expect(view.list).toHaveAttribute("aria-busy", "false");
  await expect(view.status).toHaveText(
    "후기 10개를 더 불러왔어요, 40개 중 30개.",
  );
  // 저절로 불러올 때는 포커스와 스크롤 위치를 건드리지 않는다.
  await expect(view.auto).toBeFocused();
  const moved = (await scrollTop(view.scroller)) - top;
  expect(Math.abs(moved)).toBeLessThanOrEqual(1);

  await scrollToBottom(view.scroller);
  await expect(view.list).toHaveAttribute("aria-busy", "true");
  await page.clock.runFor(delay);
  await expect(view.items).toHaveCount(40);
  await expect(view.end).toHaveText("후기 40개를 모두 봤어요");
  await expect(view.button).toHaveCount(0);
});

test("후기를 열었다 돌아오면 불러온 개수와 스크롤 위치, 포커스를 되돌린다", async ({
  page,
}) => {
  const view = await openDemo(page);
  await view.more.click();
  await page.clock.runFor(delay);
  await expect(view.items).toHaveCount(30);

  await view.scroller.evaluate((element) =>
    element.scrollTo({ top: 900, behavior: "instant" }),
  );
  await waitForScrollEnd(view.scroller);
  const top = await scrollTop(view.scroller);
  expect(top).toBeGreaterThan(0);
  // 스크롤 영역 안에 다 보이는 첫 자세히 보기 버튼을 고른다.
  const id = await view.scroller.evaluate((element) => {
    const frame = element.getBoundingClientRect();
    const buttons = element.querySelectorAll<HTMLElement>("[data-review-id]");
    const shown = Array.from(buttons).find((button) => {
      const box = button.getBoundingClientRect();
      return box.top >= frame.top && box.bottom <= frame.bottom;
    });
    return shown?.dataset.reviewId ?? "";
  });
  expect(id).not.toBe("");
  const open = view.scroller.locator(`[data-review-id="${id}"]`);
  // 클릭은 버튼을 화면 안으로 스크롤할 수 있으므로 포커스 뒤 Enter로 연다.
  await open.evaluate((element) => element.focus({ preventScroll: true }));
  await page.keyboard.press("Enter");

  const title = page.getByRole("heading", { level: 3 });
  await expect(title).toBeFocused();
  await expect(title).toHaveText(/님의 후기$/);
  await expect(view.list).toHaveCount(0);
  await expect(page.locator(".lodge-detail-note")).toHaveText(
    "목록으로 돌아가면 불러온 후기 30개와 보던 자리를 그대로 보여 줘요.",
  );

  await page.getByRole("button", { name: "목록으로", exact: true }).click();
  await expect(view.items).toHaveCount(30);
  await expect(open).toBeFocused();
  await expect(view.count).toHaveText("40개 중 30개");
  await expect(view.status).toHaveText("");
  const moved = (await scrollTop(view.scroller)) - top;
  expect(Math.abs(moved)).toBeLessThanOrEqual(1);
});

test("320px에서도 가로로 넘치지 않고 버튼이 목록 안에 들어간다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const view = await openDemo(page);
  await view.scroller.scrollIntoViewIfNeeded();
  await scrollToBottom(view.scroller);
  const frame = await view.scroller.boundingBox();
  const button = await view.more.boundingBox();
  expect(frame && button).toBeTruthy();
  if (frame && button) {
    expect(button.x).toBeGreaterThanOrEqual(frame.x);
    expect(button.x + button.width).toBeLessThanOrEqual(frame.x + frame.width);
    expect(button.height).toBeGreaterThanOrEqual(44);
  }
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
