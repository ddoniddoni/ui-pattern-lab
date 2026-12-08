import { expect, test, type Locator, type Page } from "@playwright/test";

type Row = [name: string, value: string, sentence: string];

function view(page: Page) {
  const group = page.getByRole("radiogroup", { name: "기간" });
  return {
    group,
    radio: (name: string) => group.getByRole("radio", { name, exact: true }),
    status: page.locator(".pm-status"),
    basis: page.locator(".pm-basis"),
    cards: page.locator(".pm-card"),
    card: (name: string) =>
      page.locator(".pm-card").filter({
        has: page.locator(".pm-name", { hasText: new RegExp(`^${name}$`) }),
      }),
  };
}

async function expectMetrics(page: Page, rows: Row[]) {
  const { card } = view(page);
  for (const [name, value, sentence] of rows) {
    await expect(card(name).locator(".pm-value")).toHaveText(value);
    await expect(card(name).locator(".pm-sentence")).toHaveText(sentence);
  }
}

function color(locator: Locator) {
  return locator.evaluate((element) => getComputedStyle(element).color);
}

// 카드의 왼쪽 끝 위치가 몇 가지인지 세어 열 수를 구한다.
async function columns(cards: Locator) {
  const lefts = await cards.evaluateAll((items) =>
    items.map((item) => Math.round(item.getBoundingClientRect().left)),
  );
  return new Set(lefts).size;
}

// 기간을 누르고 화면 프레임 두 개가 지난 뒤 첫 카드(예약 수)의 값을 읽는다.
function readAfterClick(page: Page, label: string) {
  return page.evaluate(async (name) => {
    const radios = document.querySelectorAll<HTMLElement>('[role="radio"]');
    const match = Array.from(radios).find((r) => r.textContent === name);
    match?.click();
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    return document.querySelector(".pm-value")?.textContent;
  }, label);
}

test("기본은 7일이고 기간을 바꾸면 값, 변화 문장, 비교 기준이 함께 바뀐다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/period-metrics");
  const { group, radio, status, basis, cards, card } = view(page);
  await expect(group.getByRole("radio")).toHaveCount(3);
  await expect(radio("7일")).toHaveAttribute("aria-checked", "true");
  await expect(radio("오늘")).toHaveAttribute("aria-checked", "false");
  await expect(group).toHaveAccessibleDescription(
    "12월 2일부터 8일까지를 직전 7일인 11월 25일부터 12월 1일까지와 비교해요.",
  );
  await expect(page.getByRole("list", { name: "7일 기준 지표" })).toBeVisible();
  await expect(cards).toHaveCount(4);
  await expect(status).toHaveAttribute("role", "status");
  await expect(status).toHaveText("");
  await expectMetrics(page, [
    ["예약 수", "82건", "직전 7일보다 11% 늘었어요"],
    ["매출", "1,500만 원", "직전 7일보다 2% 줄었어요"],
    ["평균 숙박일", "1.6박", "직전 7일보다 16% 줄었어요"],
    ["취소율", "3.7%", "직전 7일보다 3.1%p 낮아졌어요"],
  ]);
  await expect(card("예약 수").locator(".pm-extremes")).toHaveText(
    "최고 12월 6일 14건, 최저 12월 5일 10건",
  );
  // 추이 선은 화면 읽기 도구에서 숨기고 최고와 최저를 글로 남긴다.
  await expect(card("예약 수").locator(".pm-spark")).toHaveAttribute(
    "aria-hidden",
    "true",
  );

  await radio("30일").click();
  await expect(radio("30일")).toHaveAttribute("aria-checked", "true");
  await expect(radio("7일")).toHaveAttribute("aria-checked", "false");
  await expect(status).toHaveText("30일 기준으로 바꿨어요");
  await expect(basis).toHaveText(
    "11월 9일부터 12월 8일까지를 직전 30일인 10월 10일부터 11월 8일까지와 비교해요.",
  );
  await expect(
    page.getByRole("list", { name: "30일 기준 지표" }),
  ).toBeVisible();
  await expectMetrics(page, [
    ["예약 수", "296건", "직전 30일보다 36% 늘었어요"],
    ["매출", "5,772만 원", "직전 30일보다 40% 늘었어요"],
    ["평균 숙박일", "1.7박", "직전 30일보다 6% 줄었어요"],
    ["취소율", "7.1%", "직전 30일보다 3.5%p 낮아졌어요"],
  ]);
  await expect(card("매출").locator(".pm-extremes")).toHaveText(
    "최고 11월 28일 288만 원, 최저 11월 25일 96만 원",
  );
  await expect(
    page.getByText("예제라서 실제 예약 자료가 아니에요."),
  ).toBeVisible();
});

test("낮을수록 좋은 취소율은 줄면 좋은 색이라 다른 지표와 색 의미가 반대다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/period-metrics");
  const { card } = view(page);
  const change = (name: string) => card(name).locator(".pm-change");
  const badge = (name: string) => card(name).locator(".pm-badge");

  await expect(card("취소율").locator(".pm-hint")).toHaveText(
    "낮을수록 좋아요",
  );
  await expect(page.locator(".pm-hint")).toHaveCount(1);
  await expect(change("예약 수")).toHaveAttribute("data-direction", "up");
  await expect(change("예약 수")).toHaveAttribute("data-tone", "good");
  await expect(change("평균 숙박일")).toHaveAttribute("data-direction", "down");
  await expect(change("평균 숙박일")).toHaveAttribute("data-tone", "bad");
  await expect(change("취소율")).toHaveAttribute("data-direction", "down");
  await expect(change("취소율")).toHaveAttribute("data-tone", "good");

  // 부호와 화살표는 값이 움직인 방향을 따르고, 화면 읽기 도구는 문장을 읽는다.
  await expect(badge("예약 수")).toHaveText("+11%");
  await expect(badge("취소율")).toHaveText("-3.1%p");
  await expect(badge("취소율")).toHaveAttribute("aria-hidden", "true");
  await expect(badge("예약 수").locator("svg")).toHaveClass(/lucide-arrow-up/);
  await expect(badge("취소율").locator("svg")).toHaveClass(/lucide-arrow-down/);

  const good = await color(badge("예약 수"));
  const bad = await color(badge("평균 숙박일"));
  expect(good).not.toBe(bad);
  expect(await color(badge("취소율"))).toBe(good);
});

test("이전 값이 0이면 백분율 대신 새로 생겼다고 적고 취소율은 나쁜 변화로 보인다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/period-metrics");
  const { radio, status, basis, card } = view(page);
  await radio("오늘").click();
  await expect(status).toHaveText("오늘 기준으로 바꿨어요");
  await expect(basis).toHaveText(
    "12월 8일 0시부터 18시까지를 어제 같은 시간과 비교해요.",
  );
  await expectMetrics(page, [
    ["예약 수", "10건", "어제 같은 시간보다 25% 늘었어요"],
    ["매출", "192만 원", "어제 같은 시간보다 33% 늘었어요"],
    ["평균 숙박일", "1.8박", "어제 같은 시간보다 20% 늘었어요"],
    ["취소율", "10.0%", "어제 같은 시간에는 없다가 새로 생겼어요"],
  ]);

  const cancel = card("취소율");
  await expect(cancel.locator(".pm-badge")).toHaveText("새로");
  await expect(cancel.locator(".pm-change")).toHaveAttribute(
    "data-direction",
    "up",
  );
  await expect(cancel.locator(".pm-change")).toHaveAttribute(
    "data-tone",
    "bad",
  );
  await expect(card("예약 수").locator(".pm-change")).toHaveAttribute(
    "data-tone",
    "good",
  );
  expect(await color(cancel.locator(".pm-badge"))).not.toBe(
    await color(card("예약 수").locator(".pm-badge")),
  );
  await expect(cancel.locator(".pm-extremes")).toHaveText(
    "최고 9~12시 33.3%, 최저 0~3시 0.0%",
  );
});

test("방향키로 기간을 옮기며 바로 고르고 Tab은 고른 기간 하나만 받는다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/period-metrics");
  const { group, radio, status, card } = view(page);
  const value = card("예약 수").locator(".pm-value");
  await expect(group.locator('[tabindex="0"]')).toHaveCount(1);
  await radio("7일").focus();

  await page.keyboard.press("ArrowRight");
  await expect(radio("30일")).toBeFocused();
  await expect(radio("30일")).toHaveAttribute("aria-checked", "true");
  await expect(radio("30일")).toHaveAttribute("tabindex", "0");
  await expect(radio("7일")).toHaveAttribute("tabindex", "-1");
  await expect(status).toHaveText("30일 기준으로 바꿨어요");
  await expect(value).toHaveText("296건");

  // 끝에서 한 번 더 누르면 처음으로 돌아간다.
  await page.keyboard.press("ArrowRight");
  await expect(radio("오늘")).toBeFocused();
  await expect(radio("오늘")).toHaveAttribute("aria-checked", "true");
  await expect(status).toHaveText("오늘 기준으로 바꿨어요");
  await expect(value).toHaveText("10건");

  await page.keyboard.press("ArrowLeft");
  await expect(radio("30일")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(radio("오늘")).toBeFocused();
  await expect(radio("오늘")).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("End");
  await expect(radio("30일")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(radio("7일")).toBeFocused();
  await expect(radio("7일")).toHaveAttribute("aria-checked", "true");
  await expect(value).toHaveText("82건");
  await expect(group.locator('[tabindex="0"]')).toHaveCount(1);

  // 고른 칸 하나만 Tab 순서에 있으므로 한 번 더 누르면 묶음을 빠져나간다.
  await page.keyboard.press("Tab");
  await expect(group.locator(":focus")).toHaveCount(0);
});

test("넓으면 네 열, 중간이면 두 열, 320px에서는 한 열로 놓고 숫자 폭을 고정한다", async ({
  page,
}) => {
  await page.goto("/demos/period-metrics");
  const { group, cards } = view(page);
  await expect(cards).toHaveCount(4);
  await expect.poll(() => columns(cards)).toBe(4);
  await expect(cards.first().locator(".pm-value")).toHaveCSS(
    "font-variant-numeric",
    "tabular-nums",
  );

  await page.setViewportSize({ width: 600, height: 800 });
  await expect.poll(() => columns(cards)).toBe(2);

  await page.setViewportSize({ width: 320, height: 800 });
  await expect.poll(() => columns(cards)).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  for (const radio of await group.getByRole("radio").all()) {
    const box = await radio.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  const groupBox = await group.boundingBox();
  const panelBox = await page.locator(".pm-panel").boundingBox();
  expect(groupBox && panelBox).toBeTruthy();
  expect(groupBox!.x + groupBox!.width).toBeLessThanOrEqual(
    panelBox!.x + panelBox!.width,
  );
});

test("움직임을 켜 두면 바꾼 값까지 숫자를 세어 가고 추이 선을 다시 그린다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/demos/period-metrics");
  const { card } = view(page);
  const value = card("예약 수").locator(".pm-value");
  const line = card("예약 수").locator(".pm-spark svg");
  // 처음 그린 값이 최종 값이고, 처음에는 선을 다시 그리지 않는다.
  await expect(value).toHaveText("82건");
  await expect(line).toHaveCSS("animation-name", "none");
  await expect(page.locator(".pm-thumb")).not.toHaveCSS(
    "transition-duration",
    "0s",
  );

  expect(await readAfterClick(page, "30일")).not.toBe("296건");
  await expect(value).toHaveText("296건");
  await expect(line).toHaveCSS("animation-name", "pm-draw");
});

test("동작 줄이기에서는 숫자를 세지 않고 바로 최종 값을 보이며 선도 다시 그리지 않는다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/period-metrics");
  const { card, radio } = view(page);
  await expect(radio("7일")).toHaveAttribute("aria-checked", "true");
  expect(await readAfterClick(page, "30일")).toBe("296건");
  await expect(card("예약 수").locator(".pm-spark svg")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".pm-thumb")).toHaveCSS(
    "transition-duration",
    "0s",
  );
  expect(await readAfterClick(page, "오늘")).toBe("10건");
});
