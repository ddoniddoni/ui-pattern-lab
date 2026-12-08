import { expect, test, type Locator, type Page } from "@playwright/test";

const days = 30;

async function plotBox(chart: Locator) {
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  if (!box) throw new Error("라인 차트를 찾을 수 없습니다.");
  return {
    box,
    /** 1일부터 30일까지 각 날짜의 가로 좌표. 양 끝은 차트 안쪽 1px로 맞춘다. */
    dayX: (day: number) =>
      Math.min(
        box.x + box.width - 1,
        Math.max(box.x + 1, box.x + (box.width * (day - 1)) / (days - 1)),
      ),
    midY: box.y + box.height / 2,
  };
}

function summary(page: Page) {
  const card = page.locator(".spending-card");
  return {
    date: card.getByRole("heading", { level: 2 }),
    amount: card.locator(".spending-amount"),
    compare: card.locator(".spending-compare"),
    total: card.locator(".spending-total b"),
  };
}

test("차트를 끌면 날짜별 금액이 바뀌고 놓은 뒤에도 선택과 위치가 유지된다", async ({
  page,
}) => {
  await page.goto("/patterns/line-chart");
  const chart = page.getByRole("slider", { name: "11월 일별 지출" });
  await expect(chart).toHaveAttribute(
    "aria-valuetext",
    "11월 30일 월요일 14,600원",
  );
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const { box, dayX, midY } = await plotBox(chart);
  const view = summary(page);
  await expect(view.compare).toHaveText("하루 평균보다 19,727원 덜 썼어요");

  await page.mouse.move(dayX(30), midY);
  await page.mouse.down();
  await page.mouse.move(dayX(10), midY + 12, { steps: 6 });
  await expect(view.date).toHaveText("11월 10일 화요일");
  await expect(view.amount).toHaveText("26,100원");
  expect(await chart.boundingBox()).toEqual(box);
  await page.mouse.move(dayX(18), midY, { steps: 4 });
  await page.mouse.up();

  await expect(chart).toBeFocused();
  await expect(chart).toHaveAttribute("aria-valuenow", "18");
  await expect(view.amount).toHaveText("42,300원");
  await expect(view.compare).toHaveText("하루 평균보다 7,973원 더 썼어요");
  await expect(view.compare).toHaveAttribute("data-trend", "up");
  await expect(view.total).toHaveText("543,500원");

  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(chart).toHaveCSS("color-scheme", "dark");
  await expect(view.amount).toHaveText("42,300원");
  expect(await chart.boundingBox()).toEqual(box);

  await page.getByRole("button", { name: "초기화" }).click();
  await expect(chart).toHaveAttribute("aria-valuenow", "30");
});

test("방향키와 페이지 키, Home과 End로 날짜를 옮기고 화면 읽기 문구를 갱신한다", async ({
  page,
}) => {
  await page.goto("/demos/line-chart");
  const chart = page.getByRole("slider");
  const view = summary(page);
  await expect(chart).toHaveAccessibleDescription(
    "누른 채 좌우로 움직이거나 방향키로 날짜를 옮기세요",
  );
  await chart.focus();
  await chart.press("PageUp");
  await expect(chart).toHaveAttribute("aria-valuenow", "30");
  await chart.press("ArrowLeft");
  await expect(chart).toHaveAttribute(
    "aria-valuetext",
    "11월 29일 일요일 30,100원",
  );
  await chart.press("PageDown");
  await expect(chart).toHaveAttribute(
    "aria-valuetext",
    "11월 22일 일요일 27,400원",
  );
  await chart.press("PageDown");
  await chart.press("ArrowDown");
  await chart.press("ArrowDown");
  await chart.press("ArrowDown");
  await chart.press("ArrowDown");
  await expect(chart).toHaveAttribute(
    "aria-valuetext",
    "11월 11일 수요일 15,800원",
  );
  await chart.press("ArrowUp");
  await chart.press("PageUp");
  await expect(view.date).toHaveText("11월 19일 목요일");
  await chart.press("ArrowLeft");
  await chart.press("ArrowLeft");
  await expect(view.amount).toHaveText("0원");
  await expect(view.compare).toHaveText("지출이 없었어요");
  await chart.press("Home");
  await chart.press("ArrowLeft");
  await expect(chart).toHaveAttribute(
    "aria-valuetext",
    "11월 1일 일요일 38,400원",
  );
  await expect(view.total).toHaveText("38,400원");
  await chart.press("End");
  await expect(view.total).toHaveText("1,029,800원");
});

test("끌던 중 Escape나 포인터 취소가 일어나면 원래 날짜로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/line-chart");
  const chart = page.getByRole("slider");
  const { dayX, midY } = await plotBox(chart);
  const view = summary(page);
  // 브라우저마다 마우스의 포인터 번호가 달라 실제 pointerdown에서 읽어 둔다.
  await chart.evaluate((element) =>
    element.addEventListener("pointerdown", (event) => {
      element.dataset.pointer = String((event as PointerEvent).pointerId);
    }),
  );

  await page.mouse.move(dayX(22), midY);
  await page.mouse.down();
  await page.mouse.up();
  await expect(view.date).toHaveText("11월 22일 일요일");

  await page.mouse.move(dayX(22), midY);
  await page.mouse.down();
  await page.mouse.move(dayX(5), midY, { steps: 5 });
  await expect(view.date).toHaveText("11월 5일 목요일");
  await page.keyboard.press("Escape");
  await expect(view.date).toHaveText("11월 22일 일요일");
  await page.mouse.move(dayX(2), midY, { steps: 3 });
  await page.mouse.up();
  await expect(view.date).toHaveText("11월 22일 일요일");

  await page.mouse.move(dayX(22), midY);
  await page.mouse.down();
  await page.mouse.move(dayX(28), midY, { steps: 4 });
  await expect(view.date).toHaveText("11월 28일 토요일");
  await chart.dispatchEvent("pointercancel", {
    pointerId: Number(await chart.getAttribute("data-pointer")),
  });
  await expect(view.date).toHaveText("11월 22일 일요일");
  await page.mouse.up();
});

test.describe("터치", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 460 } });

  test("탭과 가로 밀기는 날짜를 고르고 세로로 밀면 페이지만 스크롤한다", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "CDP 터치 입력은 Chromium에서만 지원한다.",
    );
    await page.goto("/demos/line-chart");
    const chart = page.getByRole("slider");
    const view = summary(page);
    const { dayX, midY } = await plotBox(chart);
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

    await page.touchscreen.tap(dayX(10), midY);
    await expect(view.date).toHaveText("11월 10일 화요일");

    await touch("touchStart", dayX(10), midY);
    for (let step = 1; step <= 8; step++)
      await touch("touchMove", dayX(10 + step), midY + step);
    await touch("touchEnd", 0, 0);
    await expect(view.date).toHaveText("11월 18일 수요일");

    const scrollBefore = await page.evaluate(() => scrollY);
    await touch("touchStart", dayX(24), midY);
    for (let step = 1; step <= 8; step++)
      await touch("touchMove", dayX(24), midY - step * 18);
    await touch("touchEnd", 0, 0);
    await expect(view.date).toHaveText("11월 18일 수요일");
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(scrollBefore);
  });
});

test("표를 연 채 차트에서 날짜를 옮기면 선택한 행이 표 안에 보인다", async ({
  page,
}) => {
  await page.goto("/demos/line-chart");
  const chart = page.getByRole("slider");
  /** 선택한 행이 표의 스크롤 영역 안에 보이는지 확인한다. */
  const expectRowShown = async () => {
    const [outer, row] = await Promise.all([
      table.boundingBox(),
      current.boundingBox(),
    ]);
    if (!outer || !row) throw new Error("표를 찾을 수 없습니다.");
    // 브라우저마다 다른 소수점 반올림은 1px까지 허용한다.
    expect(row.y).toBeGreaterThanOrEqual(outer.y - 1);
    expect(row.y + row.height).toBeLessThanOrEqual(outer.y + outer.height + 1);
  };
  const summaryButton = page.locator("summary", { hasText: "표로 보기" });
  const table = page.getByRole("region", { name: "11월 일별 지출 표" });
  const current = table.locator("tr[aria-current]");
  await summaryButton.click();
  await expect(table.getByRole("row")).toHaveCount(days + 1);
  await expect(current).toHaveCount(1);
  await expect(current).toContainText("11월 30일 월요일");
  await expectRowShown();
  await chart.focus();
  await chart.press("Home");
  await expect(current).toContainText("11월 1일 일요일");
  await expect(current).toContainText("38,400원");
  await expectRowShown();
});
