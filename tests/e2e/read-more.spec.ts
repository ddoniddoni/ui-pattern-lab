import { expect, test, type Locator, type Page } from "@playwright/test";

function toggle(page: Page, name: string, action: "더 보기" | "접기") {
  return page.getByRole("button", {
    name: `${name} 님 후기 ${action}`,
    exact: true,
  });
}

function review(page: Page, name: string) {
  return page
    .locator(".readmore-review")
    .filter({ has: page.getByRole("heading", { name, exact: true }) });
}

function boxHeight(box: Locator) {
  return box.evaluate((element) => element.getBoundingClientRect().height);
}

// 글 상자에 가려진 높이. 펼친 상자는 0에 가깝다.
function clippedPart(box: Locator) {
  return box.evaluate((element) => element.scrollHeight - element.clientHeight);
}

function topOf(locator: Locator) {
  return locator.evaluate((element) => element.getBoundingClientRect().top);
}

test("실제로 넘치는 긴 후기에만 버튼을 두고 접힌 글은 보이는 줄까지만 읽힌다", async ({
  page,
}) => {
  await page.goto("/demos/read-more");
  for (const name of ["김하늘", "이서진", "정민호"]) {
    const more = toggle(page, name, "더 보기");
    await expect(more).toBeVisible();
    await expect(more).toHaveAttribute("aria-expanded", "false");
  }
  for (const name of ["박도윤", "최윤아"]) {
    const item = review(page, name);
    await expect(item.getByRole("button")).toHaveCount(0);
    await expect(item.locator(".read-more-text")).not.toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await expect(item.locator(".read-more-excerpt")).toHaveCount(0);
  }

  // 접힌 동안 전체 글은 숨기고 화면에 보이는 줄까지의 글을 대신 읽게 한다.
  const first = review(page, "김하늘");
  await expect(first.locator(".read-more-text")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  const excerpt = first.locator(".read-more-excerpt");
  await expect(excerpt).toHaveText(/^도착한 날 저녁부터 .+…$/);
  await expect(excerpt).not.toContainText("전망대");
});

test("펼치고 접으면 버튼 이름과 상태가 바뀌고 포커스는 버튼에 남는다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/read-more");
  const first = review(page, "김하늘");
  const box = first.locator(".read-more-box");
  const more = toggle(page, "김하늘", "더 보기");
  const less = toggle(page, "김하늘", "접기");
  await expect(more).toBeVisible();

  const controls = await more.getAttribute("aria-controls");
  expect(controls).toBeTruthy();
  await expect(page.locator(`[id="${controls}"]`)).toHaveClass(/read-more-box/);
  const collapsed = await boxHeight(box);

  await more.focus();
  await page.keyboard.press("Enter");
  await expect(less).toBeFocused();
  await expect(less).toHaveAttribute("aria-expanded", "true");
  await expect(first.locator(".read-more-text")).not.toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await expect(first.locator(".read-more-excerpt")).toHaveCount(0);
  await expect.poll(() => boxHeight(box)).toBeGreaterThan(collapsed + 20);
  // 펼친 글 상자는 잘린 부분 없이 끝까지 보여 준다.
  await expect.poll(() => clippedPart(box)).toBeLessThanOrEqual(1);
  // 다른 후기는 그대로 접혀 있다.
  await expect(toggle(page, "이서진", "더 보기")).toHaveAttribute(
    "aria-expanded",
    "false",
  );

  await page.keyboard.press("Space");
  await expect(more).toBeFocused();
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await expect.poll(() => boxHeight(box)).toBeLessThan(collapsed + 2);
  await expect(first.locator(".read-more-excerpt")).toHaveText(/…$/);

  // 버튼이 화면 안에 남는 위치에서 접으면 스크롤하지 않는다.
  await more.click();
  await expect(less).toHaveAttribute("aria-expanded", "true");
  const before = await page.evaluate(() => window.scrollY);
  await less.click();
  await expect(more).toHaveAttribute("aria-expanded", "false");
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("접은 뒤 버튼이 화면 위로 벗어나게 되면 후기 위쪽으로 스크롤한다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 480 });
  await page.goto("/demos/read-more");
  const more = toggle(page, "김하늘", "더 보기");
  const less = toggle(page, "김하늘", "접기");
  await more.click();
  await expect(less).toHaveAttribute("aria-expanded", "true");

  // 펼친 글을 끝까지 읽어 접기 버튼이 화면 위쪽에 닿은 상황을 만든다.
  await less.evaluate((element) => {
    window.scrollBy(0, element.getBoundingClientRect().top - 24);
  });
  await expect.poll(() => topOf(less)).toBeLessThan(40);
  const scrolled = await page.evaluate(() => window.scrollY);

  await less.click();
  await expect(more).toBeFocused();
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await expect(more).toBeInViewport();
  await expect(
    page.getByRole("heading", { name: "김하늘", exact: true }),
  ).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(scrolled);
});

test("너비가 바뀌면 줄을 다시 재서 버튼을 더하거나 뺀다", async ({ page }) => {
  await page.goto("/demos/read-more");
  await expect(toggle(page, "김하늘", "더 보기")).toBeVisible();
  const middle = toggle(page, "최윤아", "더 보기");
  const middleText = review(page, "최윤아").locator(".read-more-text");
  await expect(middle).toHaveCount(0);

  // 좁은 화면에서는 두 줄이던 후기가 세 줄을 넘는다.
  await page.setViewportSize({ width: 320, height: 720 });
  await expect(middle).toBeVisible();
  await expect(middle).toHaveAttribute("aria-expanded", "false");
  await expect(middleText).toHaveAttribute("aria-hidden", "true");
  await expect(review(page, "박도윤").getByRole("button")).toHaveCount(0);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(middle).toHaveCount(0);
  await expect(middleText).not.toHaveAttribute("aria-hidden", "true");
});
