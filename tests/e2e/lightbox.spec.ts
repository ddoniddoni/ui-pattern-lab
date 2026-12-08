import { expect, test, type Page } from "@playwright/test";

const alts = [
  "새벽 호수 위로 물안개가 낮게 깔린 풍경",
  "물안개 속에서 창마다 불이 켜진 통나무 산장",
  "산장으로 이어지는 자작나무 숲길",
  "잔잔한 호수로 뻗은 나무 선착장과 작은 배",
  "단풍 든 능선 너머로 해가 떠오르는 아침",
  "해 질 녘 마당에 피운 모닥불과 나무 의자 두 개",
  "산장 지붕 위로 별이 가득한 밤하늘과 초승달",
  "눈 덮인 산장 지붕 아래로 고드름이 맺힌 겨울",
];

function parts(page: Page) {
  const dialog = page.getByRole("dialog");
  return {
    dialog,
    thumb: (n: number) =>
      page.getByRole("button", { name: `${alts[n - 1]} 크게 보기` }),
    close: dialog.getByRole("button", { name: "닫기", exact: true }),
    prev: dialog.getByRole("button", { name: "이전 사진" }),
    next: dialog.getByRole("button", { name: "다음 사진" }),
    position: page.locator(".lightbox-position"),
    live: page.locator(".lightbox-sr"),
  };
}

test.use({ reducedMotion: "reduce" });

test("작은 사진을 누르면 그 사진으로 열고 Tab은 창 안의 버튼만 돈다", async ({
  page,
}) => {
  await page.goto("/demos/lightbox");
  const { dialog, thumb, close, prev, next, position } = parts(page);
  await expect(thumb(3)).toHaveAttribute("aria-haspopup", "dialog");
  await expect(dialog).toBeHidden();

  await thumb(3).click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleName(alts[2]);
  await expect(dialog).toHaveAccessibleDescription("8장 중 3번째");
  await expect(dialog.getByRole("img", { name: alts[2] })).toBeVisible();
  await expect(position).toHaveText("8장 중 3번째");
  await expect(close).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(prev).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(next).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(next).toBeFocused();
});

test("방향키와 버튼으로 넘기고 끝에서는 버튼을 끄며 포커스를 옮긴다", async ({
  page,
}) => {
  await page.goto("/demos/lightbox");
  const { dialog, thumb, prev, next, position, live } = parts(page);
  await thumb(1).click();
  await expect(prev).toBeDisabled();
  await expect(live).toHaveText("");

  await page.keyboard.press("ArrowRight");
  await expect(position).toHaveText("8장 중 2번째");
  await expect(dialog).toHaveAccessibleName(alts[1]);
  await expect(live).toHaveText(`8장 중 2번째, ${alts[1]}`);
  await expect(prev).toBeEnabled();
  await page.keyboard.press("ArrowLeft");
  await expect(position).toHaveText("8장 중 1번째");

  await page.keyboard.press("End");
  await expect(position).toHaveText("8장 중 8번째");
  await expect(next).toBeDisabled();
  await page.keyboard.press("ArrowRight");
  await expect(position).toHaveText("8장 중 8번째");
  await page.keyboard.press("Home");
  await expect(position).toHaveText("8장 중 1번째");
  await expect(prev).toBeDisabled();

  await next.focus();
  for (let n = 2; n <= 8; n++) {
    await page.keyboard.press("Enter");
    await expect(position).toHaveText(`8장 중 ${n}번째`);
  }
  await expect(next).toBeDisabled();
  await expect(prev).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(position).toHaveText("8장 중 7번째");
});

test("Escape나 배경을 눌러 닫으면 마지막으로 본 사진으로 포커스를 돌려준다", async ({
  page,
}) => {
  await page.goto("/demos/lightbox");
  const { dialog, thumb } = parts(page);

  await thumb(3).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(thumb(3)).toBeFocused();

  await thumb(3).press("Enter");
  await expect(dialog).toHaveAccessibleName(alts[2]);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toHaveAccessibleName(alts[4]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(thumb(5)).toBeFocused();

  await thumb(5).click();
  await expect(dialog).toBeVisible();
  await page
    .locator(".lightbox-backdrop")
    .click({ position: { x: 12, y: 12 } });
  await expect(dialog).toBeHidden();
  await expect(thumb(5)).toBeFocused();
});

test.describe("작은 화면", () => {
  test.use({ viewport: { width: 375, height: 560 } });

  test("열려 있는 동안 뒤 페이지는 스크롤하지 않고 닫으면 위치를 지킨다", async ({
    page,
  }) => {
    await page.goto("/demos/lightbox");
    const { dialog, thumb } = parts(page);
    await thumb(8).scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(0);

    await thumb(8).click();
    await expect(dialog).toBeVisible();
    const opened = await page.evaluate(() => window.scrollY);
    await expect
      .poll(() =>
        page.evaluate(
          () => getComputedStyle(document.documentElement).overflowY,
        ),
      )
      .toBe("hidden");
    await page.mouse.move(187, 280);
    await page.mouse.wheel(0, -600);
    // 휠 스크롤은 기다릴 신호가 없어 잠시 두고 위치가 그대로인지 본다.
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(opened);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(thumb(8)).toBeFocused();
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).overflowY,
      ),
    ).not.toBe("hidden");
    expect(await page.evaluate(() => window.scrollY)).toBe(opened);
  });
});

test.describe("터치", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 640 } });

  test("좌우로 밀어 넘기고 아래로 끌어 닫는다", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "CDP 터치 입력은 Chromium에서만 지원한다.",
    );
    await page.goto("/demos/lightbox");
    const { dialog, thumb, position } = parts(page);
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      x: number,
      y: number,
    ) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    async function drag(dx: number, dy: number) {
      const box = (await dialog.getByRole("img").boundingBox())!;
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await touch("touchStart", x, y);
      for (let step = 1; step <= 8; step++)
        await touch("touchMove", x + (dx * step) / 8, y + (dy * step) / 8);
      await touch("touchEnd", 0, 0);
    }

    await thumb(3).tap();
    await expect(dialog).toBeVisible();
    // 한 손가락 밀기만 받고 두 손가락 확대는 브라우저에 맡긴다.
    await expect(page.locator(".lightbox-stage")).toHaveCSS(
      "touch-action",
      "pinch-zoom",
    );

    await drag(-160, 6);
    await expect(position).toHaveText("8장 중 4번째");
    await expect(dialog).toHaveAccessibleName(alts[3]);
    await drag(160, -4);
    await expect(position).toHaveText("8장 중 3번째");

    // 조금만 밀었다 놓으면 넘기지 않는다.
    await drag(-20, 0);
    await expect(position).toHaveText("8장 중 3번째");
    await expect(dialog).toBeVisible();

    await drag(4, 200);
    await expect(dialog).toBeHidden();
    await expect(thumb(3)).toBeFocused();
  });
});

test.describe("320px", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("목록과 열린 창 모두 넘치지 않고 버튼이 44px 이상이다", async ({
    page,
  }) => {
    await page.goto("/demos/lightbox?theme=dark");
    const { dialog, thumb } = parts(page);
    const width = () =>
      page.evaluate(() => document.documentElement.scrollWidth);
    await expect(thumb(1)).toBeVisible();
    expect(await width()).toBe(320);
    const tile = await thumb(1).boundingBox();
    expect(tile?.height).toBeGreaterThanOrEqual(44);

    await thumb(1).click();
    await expect(dialog.getByRole("img")).toBeInViewport();
    await expect(dialog.locator(".lightbox-caption")).toBeInViewport();
    for (const button of await dialog.getByRole("button").all()) {
      const box = await button.boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
    expect(await width()).toBe(320);
  });
});
