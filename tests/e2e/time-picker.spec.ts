import { test, expect, type Page } from "@playwright/test";

function controls(page: Page) {
  return {
    hour: page.getByRole("spinbutton", { name: "도착 시간 시" }),
    minute: page.getByRole("spinbutton", { name: "도착 시간 분" }),
    range: page.getByRole("slider", { name: "도착 시간 조절" }),
    play: page.getByRole("button", { name: "하루 재생" }),
    stop: page.getByRole("button", { name: "멈추기" }),
  };
}

test("시와 분을 수정하고 잘못된 입력을 취소해도 시간 막대가 움직이지 않는다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/patterns/time-picker");
  const { hour, minute, range } = controls(page);
  await expect(range).toHaveValue("1110");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.locator(".demo-box").scrollIntoViewIfNeeded();
  const bounds = await range.boundingBox();
  await hour.click();
  await page.keyboard.type("21");
  await hour.press("Enter");
  await expect(hour).toHaveValue("21");
  await hour.fill("24");
  await expect(hour).toHaveAccessibleDescription("00~23시로 입력하세요");
  await hour.press("Enter");
  await expect(hour).toHaveAttribute("aria-invalid", "true");
  expect(await range.boundingBox()).toEqual(bounds);
  await hour.press("Escape");
  await expect(hour).toHaveValue("21");
  await hour.fill("8");
  await hour.press("Tab");
  await expect(hour).toHaveValue("08");
  await minute.fill("60");
  await expect(minute).toHaveAccessibleDescription("00~59분으로 입력하세요");
  expect(await range.boundingBox()).toEqual(bounds);
  await minute.fill("05");
  await minute.press("Enter");
  await expect(range).toHaveValue("485");
  await expect(range).toHaveAttribute("aria-valuetext", "8시 5분");
  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(range).toHaveCSS("color-scheme", "dark");
  await expect(range).toHaveValue("485");
  await page.getByRole("button", { name: "초기화" }).click();
  await expect(range).toHaveValue("1110");
});

test("키보드로 분과 시간을 이동하고 하루의 양 끝에서 멈춘다", async ({
  page,
}) => {
  await page.goto("/demos/time-picker");
  const { hour, minute, range } = controls(page);
  await range.press("Home");
  await range.press("ArrowLeft");
  await expect(range).toHaveValue("0");
  await expect(hour).toHaveValue("00");
  await range.press("PageUp");
  await range.press("ArrowRight");
  await expect(range).toHaveValue("61");
  await expect(minute).toHaveValue("01");
  await range.press("End");
  await range.press("PageUp");
  await expect(range).toHaveValue("1439");
  await expect(range).toHaveAttribute("aria-valuetext", "23시 59분");
  await range.press("PageDown");
  await expect(hour).toHaveValue("22");
  await hour.press("ArrowUp");
  await minute.press("Home");
  await expect(range).toHaveValue("1380");
  await hour.press("ArrowUp");
  await expect(range).toHaveValue("0");
  await minute.press("ArrowDown");
  await expect(minute).toHaveValue("59");
});

test("하루 재생은 자정을 지나며 멈추거나 직접 고른 시간을 유지하고 한 바퀴 뒤 종료한다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/time-picker");
  const { range, play, stop } = controls(page);
  await range.press("End");
  await play.click();
  await page.clock.fastForward(2200);
  await stop.click();
  const paused = await range.inputValue();
  expect(Number(paused)).toBeLessThan(300);
  await page.clock.fastForward(5000);
  await expect(range).toHaveValue(paused);
  await play.click();
  await page.getByRole("button", { name: /^아침/ }).click();
  await page.clock.fastForward(3000);
  await expect(range).toHaveValue("420");
  await expect(play).toBeVisible();
  await play.click();
  await page.clock.fastForward(24500);
  await expect(play).toBeVisible();
  await expect(range).toHaveValue("420");
});

test.describe("터치와 감소 모션", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 375, height: 760 },
    reducedMotion: "reduce",
  });
  test("시간대를 탭하고 막대를 조절하면 풍경과 시각이 함께 갱신된다", async ({
    page,
  }) => {
    await page.goto("/demos/time-picker?theme=light");
    const { hour, range } = controls(page);
    const landscape = page.locator(".time-landscape");
    await page.getByRole("button", { name: /^밤/ }).tap();
    await expect(landscape).toHaveAttribute("data-moon", "true");
    await expect(hour).toHaveValue("22");
    const box = await range.boundingBox();
    if (!box) throw new Error("시간 막대를 찾을 수 없습니다.");
    await range.tap({
      position: { x: Math.round(box.width / 2), y: Math.round(box.height / 2) },
    });
    expect(Math.abs(Number(await range.inputValue()) - 720)).toBeLessThan(6);
    await expect(landscape).toHaveAttribute("data-moon", "false");
    await page.getByRole("button", { name: /^낮/ }).tap();
    await expect(range).toHaveValue("720");
    expect(await range.boundingBox()).toEqual(box);
  });
});
