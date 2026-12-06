import { expect, test, type Locator } from "@playwright/test";

async function bounds(control: Locator) {
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  if (!box) throw new Error("이미지 비교 영역을 찾을 수 없습니다.");
  return box;
}

test("그림을 끌고 방향과 테마를 바꿔도 비율과 화면 위치가 유지된다", async ({
  page,
}) => {
  await page.goto("/patterns/image-comparison");
  const slider = page.getByRole("slider", { name: "물안개 산장 계절 비교" });
  await expect(slider).toHaveValue("50");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.locator(".demo-box").scrollIntoViewIfNeeded();
  const box = await bounds(slider);
  const x = (ratio: number) => box.x + box.width * ratio;
  const y = (ratio: number) => box.y + box.height * ratio;
  await page.mouse.move(x(0.5), y(0.5));
  await page.mouse.down();
  await page.mouse.move(x(0.72), y(0.48), { steps: 5 });
  await expect(slider).toHaveValue("72");
  await page.mouse.up();
  await page.getByRole("button", { name: "상하", exact: true }).click();
  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(slider).toHaveCSS("color-scheme", "dark");
  await expect(slider).toHaveAttribute("aria-orientation", "vertical");
  await expect(slider).toHaveAttribute("aria-valuetext", "여름 72%, 겨울 28%");
  expect(await slider.boundingBox()).toEqual(box);
  await page.mouse.move(x(0.5), y(0.72));
  await page.mouse.down();
  await page.mouse.move(x(0.45), y(0.37), { steps: 4 });
  await page.mouse.up();
  await expect(slider).toHaveValue("37");
  await page.getByRole("button", { name: "반반 보기" }).click();
  await expect(slider).toHaveValue("50");
  await expect(slider).toHaveAttribute("aria-orientation", "vertical");
  await page.getByRole("button", { name: "초기화" }).click();
  await expect(slider).toHaveAttribute("aria-orientation", "horizontal");
  expect(await slider.boundingBox()).toEqual(box);
});

test("방향키와 페이지 키, Home과 End로 두 계절을 비교한다", async ({
  page,
}) => {
  await page.goto("/demos/image-comparison");
  const slider = page.getByRole("slider");
  await expect(slider).toHaveAccessibleDescription(/초록 지붕.*눈이 쌓이고/);
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("51");
  await slider.press("PageUp");
  await expect(slider).toHaveValue("61");
  await slider.press("PageDown");
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("50");
  await page.getByRole("button", { name: "상하" }).click();
  await slider.press("ArrowDown");
  await expect(slider).toHaveValue("51");
  await slider.press("ArrowUp");
  await expect(slider).toHaveValue("50");
  await slider.press("End");
  await slider.press("PageUp");
  await expect(slider).toHaveAttribute("aria-valuetext", "여름 100%, 겨울 0%");
  await slider.press("Home");
  await slider.press("ArrowUp");
  await expect(slider).toHaveAttribute("aria-valuetext", "여름 0%, 겨울 100%");
});

test("양 끝에서 손잡이를 클릭하면 비율이 튀지 않고 반대쪽 끝까지 끌 수 있다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/image-comparison");
  const slider = page.getByRole("slider");
  const handle = page.locator(".comparison-grip");
  const box = await bounds(slider);
  await slider.press("Home");
  await handle.click();
  await expect(slider).toHaveValue("0");
  await handle.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 1, box.y + box.height / 2, {
    steps: 5,
  });
  await page.mouse.up();
  await expect(slider).toHaveValue("100");
  await handle.hover();
  await page.mouse.down();
  await page.mouse.move(box.x - 1, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(slider).toHaveValue("0");
});

test.describe("작은 터치 화면", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 320, height: 730 },
    reducedMotion: "reduce",
  });
  test("사진을 탭하면 두 방향 모두 탭한 지점에서 나뉜다", async ({ page }) => {
    await page.goto("/demos/image-comparison?theme=dark");
    const slider = page.getByRole("slider");
    const box = await bounds(slider);
    await page.touchscreen.tap(
      box.x + box.width * 0.25,
      box.y + box.height * 0.67,
    );
    await expect(slider).toHaveValue("25");
    await page.getByRole("button", { name: "상하" }).tap();
    await page.touchscreen.tap(
      box.x + box.width * 0.25,
      box.y + box.height * 0.67,
    );
    await expect(slider).toHaveValue("67");
    await expect(page.locator(".comparison-view")).toHaveCSS(
      "transition-duration",
      "0s",
    );
    expect(await slider.boundingBox()).toEqual(box);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
});
