import { expect, test, type Page } from "@playwright/test";

test.use({ timezoneId: "Asia/Seoul" });

function date(page: Page, day: number, month = 12, year = 2026) {
  return page.getByRole("button", {
    name: new RegExp("^" + year + "년 " + month + "월 " + day + "일"),
  });
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-07T03:00:00Z"));
});

test("날짜를 거꾸로 고르거나 드래그해도 미리보기와 확정 위치가 같다", async ({
  page,
}) => {
  await page.goto("/patterns/date-range-picker");
  const calendar = page.getByRole("grid");
  const status = page.locator(".stay-foot").getByRole("status");
  await expect(status).toHaveText("3박 선택 완료");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.locator(".demo-box").scrollIntoViewIfNeeded();
  const position = await calendar.boundingBox();
  await date(page, 14).click();
  await date(page, 9).hover();
  await expect(status).toHaveText("5박 미리보기");
  await expect(page.locator(".stay-dates")).toContainText("예상 5박");
  expect(await calendar.boundingBox()).toEqual(position);
  await date(page, 9).click();
  await expect(status).toHaveText("5박 선택 완료");
  await expect(page.getByRole("gridcell", { selected: true })).toHaveCount(6);
  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(page.locator(".stay-dates")).toHaveText(/12\.09.*12\.14.*5박/);
  await date(page, 8).hover();
  await page.mouse.down();
  await date(page, 12).hover();
  await expect(status).toHaveText("4박 미리보기");
  await page.mouse.up();
  await expect(status).toHaveText("4박 선택 완료");
  await page.getByRole("button", { name: "지우기" }).click();
  await expect(page.getByRole("gridcell", { selected: true })).toHaveCount(0);
  expect(await calendar.boundingBox()).toEqual(position);
  await page.getByRole("button", { name: "초기화" }).click();
  await expect(status).toHaveText("3박 선택 완료");
});

test("예약 불가일을 건너뛸 수 없고 Escape로 원래 날짜와 포커스를 복원한다", async ({
  page,
}) => {
  await page.goto("/demos/date-range-picker");
  const status = page.getByRole("status");
  await expect(date(page, 6)).toBeDisabled();
  await expect(date(page, 17)).toBeDisabled();
  await expect(date(page, 7)).toHaveAttribute("aria-current", "date");
  await date(page, 16).click();
  await date(page, 18).click();
  await expect(status).toHaveText("예약 불가일이 포함돼요");
  await expect(page.getByRole("gridcell", { selected: true })).toHaveCount(1);
  await date(page, 18).press("PageDown");
  await expect(date(page, 18, 1, 2027)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(status).toHaveText("3박 선택 완료");
  await expect(date(page, 8)).toBeFocused();
  await expect(page.locator('[role=grid] button[tabindex="0"]')).toHaveCount(1);
});

test("키보드로 연말을 넘어 선택하고 월말과 예약 경계에서 이동을 제한한다", async ({
  page,
}) => {
  await page.goto("/demos/date-range-picker");
  await date(page, 31).press("Enter");
  await page.keyboard.press("ArrowRight");
  await expect(date(page, 1, 1, 2027)).toBeFocused();
  await page.keyboard.press("End");
  await expect(date(page, 2, 1, 2027)).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toHaveText("2박 선택 완료");
  await date(page, 31, 1, 2027).press("PageDown");
  await expect(date(page, 28, 2, 2027)).toBeFocused();
  await page.keyboard.press("Shift+PageDown");
  await expect(date(page, 7, 12, 2027)).toBeFocused();
  await expect(page.getByRole("button", { name: "다음 달" })).toBeDisabled();
  await page.keyboard.press("Shift+PageUp");
  await page.keyboard.press("Home");
  await expect(date(page, 7)).toBeFocused();
  await expect(page.getByRole("button", { name: "이전 달" })).toBeDisabled();
});

test.describe("작은 터치 화면", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 320, height: 780 },
    reducedMotion: "reduce",
  });
  test("탭 두 번으로 월을 넘겨 고르고 움직임을 줄여도 달력 크기를 유지한다", async ({
    page,
  }) => {
    await page.goto("/demos/date-range-picker?theme=dark");
    const calendar = page.getByRole("grid");
    await expect(calendar).toHaveCSS("color-scheme", "dark");
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const before = await calendar.boundingBox();
    await date(page, 29).tap();
    await page.getByRole("button", { name: "다음 달" }).tap();
    await date(page, 2, 1, 2027).tap();
    await expect(page.getByRole("status")).toHaveText("4박 선택 완료");
    expect(await calendar.boundingBox()).toEqual(before);
    expect(
      await page
        .locator(".stay-view")
        .evaluate((el) => getComputedStyle(el, "::before").transitionDuration),
    ).toBe("0s");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
});
