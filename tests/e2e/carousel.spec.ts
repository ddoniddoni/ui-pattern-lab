import { expect, test, type Locator, type Page } from "@playwright/test";

function parts(page: Page) {
  return {
    carousel: page.getByRole("region", { name: "객실 사진" }),
    track: page.locator(".carousel-track"),
    count: page.locator(".carousel-count"),
    live: page.locator(".carousel-sr"),
    prev: page.getByRole("button", { name: "이전 사진" }),
    next: page.getByRole("button", { name: "다음 사진" }),
    dot: (n: number) =>
      page.getByRole("button", { name: `${n}번째 사진 보기` }),
    slide: (n: number) => page.getByRole("group", { name: `4장 중 ${n}번째` }),
  };
}

// 가짜 시계는 부드러운 스크롤보다 먼저 스크롤 끝 타이머를 부를 수 있다.
// 실제 시간으로 스크롤이 멈출 때까지 기다린 뒤 시계를 다시 돌린다.
async function settle(track: Locator) {
  let last = -1;
  await expect
    .poll(
      async () => {
        const left = await track.evaluate((element) => element.scrollLeft);
        const still = left === last;
        last = left;
        return still;
      },
      { intervals: [100] },
    )
    .toBe(true);
}

test("이전과 다음 버튼, 점으로 장을 옮기고 처음과 끝에서는 버튼을 막는다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/carousel");
  const { carousel, count, live, prev, next, dot, slide } = parts(page);
  await expect(carousel).toHaveAttribute("aria-roledescription", "캐러셀");
  await expect(slide(1)).toHaveAttribute("aria-roledescription", "슬라이드");
  await expect(count).toHaveText("1 / 4");
  await expect(prev).toBeDisabled();
  await expect(dot(1)).toHaveAttribute("aria-current", "true");
  await expect(live).toHaveAttribute("aria-live", "polite");

  await next.click();
  await expect(count).toHaveText("2 / 4");
  await expect(live).toHaveText("4장 중 2번째");
  await expect(dot(2)).toHaveAttribute("aria-current", "true");
  await expect(dot(1)).not.toHaveAttribute("aria-current");
  await expect(slide(2)).toBeInViewport({ ratio: 0.9 });
  await expect(prev).toBeEnabled();

  await dot(4).click();
  await expect(count).toHaveText("4 / 4");
  await expect(slide(4)).toBeInViewport({ ratio: 0.9 });
  await expect(next).toBeDisabled();

  await page.getByRole("button", { name: "별빛 가족실 고르기" }).click();
  await expect(page.locator(".carousel-picked")).toHaveText(
    "고른 객실: 별빛 가족실",
  );
  await expect(page.locator(".carousel-note")).toContainText(
    "예제라서 실제로 예약하지 않아요.",
  );
});

test("끝에 닿아 버튼이 꺼지면 포커스가 반대쪽 버튼으로 옮겨 간다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/carousel");
  const { count, prev, next } = parts(page);

  await next.focus();
  for (const n of [2, 3, 4]) {
    await page.keyboard.press("Enter");
    await expect(count).toHaveText(`${n} / 4`);
  }
  await expect(next).toBeDisabled();
  await expect(prev).toBeFocused();

  for (const n of [3, 2, 1]) {
    await page.keyboard.press("Enter");
    await expect(count).toHaveText(`${n} / 4`);
  }
  await expect(prev).toBeDisabled();
  await expect(next).toBeFocused();
});

test("손으로 밀어 스크롤이 멈추면 점과 번호가 그 위치를 따라온다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/carousel");
  const { track, count, live, prev, next, dot } = parts(page);

  await track.evaluate((element) =>
    element.scrollTo({ left: element.clientWidth * 2 }),
  );
  await expect(count).toHaveText("3 / 4");
  await expect(dot(3)).toHaveAttribute("aria-current", "true");
  await expect(live).toHaveText("4장 중 3번째");
  await expect(prev).toBeEnabled();
  await expect(next).toBeEnabled();

  await track.focus();
  await track.press("End");
  await expect(count).toHaveText("4 / 4");
  await expect(next).toBeDisabled();
  await track.press("ArrowLeft");
  await expect(count).toHaveText("3 / 4");
  await track.press("Home");
  await expect(count).toHaveText("1 / 4");
  await expect(prev).toBeDisabled();
  await expect
    .poll(() => track.evaluate((element) => element.scrollLeft))
    .toBe(0);
});

test("자동으로 넘기다가 정지 버튼, 마우스, 포커스로 멈춘다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/carousel");
  const { track, count, live, next } = parts(page);
  await expect(page.getByRole("button", { name: /자동 넘김/ })).toHaveCount(0);

  await page.getByLabel("자동으로 넘기기").check();
  const pause = page.getByRole("button", { name: "자동 넘김 정지" });
  await expect(pause).toBeVisible();
  await expect(live).toHaveAttribute("aria-live", "off");
  await page.clock.runFor(5_000);
  await expect(count).toHaveText("2 / 4");
  await settle(track);

  // 사진 위에 마우스를 올리면 쉬고 치우면 다시 넘어간다.
  await track.hover();
  await expect(live).toHaveAttribute("aria-live", "polite");
  await page.clock.runFor(12_000);
  await expect(count).toHaveText("2 / 4");
  await page.mouse.move(0, 0);
  await page.clock.runFor(5_000);
  await expect(count).toHaveText("3 / 4");
  await settle(track);

  await pause.click();
  const play = page.getByRole("button", { name: "자동 넘김 재생" });
  await expect(play).toBeFocused();
  await expect(live).toHaveAttribute("aria-live", "polite");
  await page.clock.runFor(12_000);
  await expect(count).toHaveText("3 / 4");

  // 끝에서는 첫 장으로 돌아간다.
  await play.click();
  await expect(live).toHaveAttribute("aria-live", "off");
  await page.clock.runFor(5_000);
  await expect(count).toHaveText("4 / 4");
  await settle(track);
  await page.clock.runFor(5_000);
  await expect(count).toHaveText("1 / 4");
  await settle(track);

  await next.focus();
  await expect(live).toHaveAttribute("aria-live", "polite");
  await page.clock.runFor(12_000);
  await expect(count).toHaveText("1 / 4");
});

test("동작 줄이기에서는 자동으로 넘기기를 켜도 넘어가지 않는다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/demos/carousel");
  const { count, live } = parts(page);

  await page.getByLabel("자동으로 넘기기").check();
  await expect(page.locator(".carousel-hint")).toHaveText(
    "동작 줄이기 설정이 켜져 있어 자동으로 넘기지 않아요.",
  );
  await expect(page.getByRole("button", { name: /자동 넘김/ })).toHaveCount(0);
  await page.clock.runFor(15_000);
  await expect(count).toHaveText("1 / 4");
  await expect(live).toHaveAttribute("aria-live", "polite");
});

test.describe("작은 화면", () => {
  test.use({
    viewport: { width: 320, height: 760 },
    reducedMotion: "reduce",
  });
  test("320px에서 넘치지 않고 조작 버튼이 44px 이상이다", async ({ page }) => {
    await page.goto("/demos/carousel?theme=dark");
    const { carousel, slide } = parts(page);
    await expect(slide(1)).toBeInViewport({ ratio: 0.9 });
    for (const button of await carousel.getByRole("button").all()) {
      const box = await button.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
});
