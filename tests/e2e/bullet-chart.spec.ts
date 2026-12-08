import { expect, test, type Locator, type Page } from "@playwright/test";

function chart(page: Page) {
  return {
    list: page.getByRole("list", { name: "12월 지표별 목표 대비 실적" }),
    meter: (name: string) => page.getByRole("meter", { name, exact: true }),
    tip: page.getByRole("tooltip"),
  };
}

async function box(locator: Locator) {
  const result = await locator.boundingBox();
  if (!result) throw new Error("요소의 위치를 찾을 수 없습니다.");
  return result;
}

const rows = [
  {
    name: "매출",
    text: "매출 1,720만 원, 목표 2,000만 원의 86%, 보통 구간",
    main: "목표의 86%",
    sub: "280만 원 남았어요",
    state: "under",
  },
  {
    name: "객실 점유율",
    text: "객실 점유율 62%, 목표 80%의 77%, 부족 구간",
    main: "목표의 77%",
    sub: "18%p 남았어요",
    state: "under",
  },
  {
    name: "후기 평점",
    text: "후기 평점 4.6점, 목표 4.8점의 95%, 좋음 구간",
    main: "목표의 95%",
    sub: "0.2점 남았어요",
    state: "under",
  },
  {
    name: "재방문율",
    text: "재방문율 24%, 목표 22%보다 9% 높음, 좋음 구간",
    main: "목표를 9% 넘었어요",
    sub: "목표보다 2%p 많아요",
    state: "over",
  },
];

test("줄마다 meter로 실적, 달성률, 구간을 읽고 목표를 넘은 줄은 넘은 비율을 적는다", async ({
  page,
}) => {
  await page.goto("/demos/bullet-chart");
  const { list, meter } = chart(page);
  await expect(page.getByRole("meter")).toHaveCount(4);
  await expect(list).toHaveAccessibleDescription(
    "줄에 마우스를 올리거나 Tab으로 옮기면 실적, 목표, 구간 설명이 나와요. Escape로 닫을 수 있어요.",
  );

  for (const row of rows) {
    const item = meter(row.name);
    await expect(item).toHaveAttribute("aria-valuetext", row.text);
    await expect(item).toHaveAttribute("data-state", row.state);
    await expect(item.locator(".bullet-name")).toHaveText(row.name);
    await expect(item.locator(".bullet-status-main")).toHaveText(row.main);
    await expect(item.locator(".bullet-status-sub")).toHaveText(row.sub);
  }

  const sales = meter("매출");
  await expect(sales).toHaveAttribute("aria-valuenow", "17200000");
  await expect(sales).toHaveAttribute("aria-valuemin", "0");
  await expect(sales).toHaveAttribute("aria-valuemax", "24000000");
  await expect(meter("후기 평점")).toHaveAttribute("aria-valuenow", "4.6");
  await expect(meter("후기 평점")).toHaveAttribute("aria-valuemax", "5");

  const summary = page.locator(".bullet-summary");
  const count = (label: string) =>
    summary.locator("div", { hasText: label }).locator("dd");
  await expect(count("목표를 넘은 지표")).toHaveText("1개");
  await expect(count("목표에 못 미친 지표")).toHaveText("3개");
  const legend = page.getByRole("list", { name: "범례" });
  for (const word of ["부족 구간", "보통 구간", "좋음 구간", "실적", "목표"]) {
    await expect(legend.getByText(word, { exact: true })).toBeVisible();
  }
});

test("마우스를 올리면 실적, 목표, 구간 범위를 설명하고 Escape로 닫는다", async ({
  page,
}) => {
  await page.goto("/demos/bullet-chart");
  const { meter, tip } = chart(page);
  await expect(tip).toHaveCount(0);

  const sales = meter("매출");
  const tipId = await sales.getAttribute("aria-describedby");
  await sales.hover();
  await expect(tip).toHaveCount(1);
  await expect(tip).toHaveAttribute("id", tipId ?? "");
  await expect(tip).toHaveText(
    "실적 1,720만 원, 목표 2,000만 원. 보통 구간은 1,400만 원 이상 1,800만 원 미만이에요.",
  );

  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);

  await meter("재방문율").hover();
  await expect(tip).toHaveText(
    "실적 24%, 목표 22%. 좋음 구간은 20% 이상이에요.",
  );
  await page.mouse.move(0, 0);
  await expect(tip).toHaveCount(0);
});

test("Tab으로 줄에 초점을 두면 설명이 나오고 줄을 옮기면 설명도 따라간다", async ({
  page,
}) => {
  await page.goto("/demos/bullet-chart");
  const { meter, tip } = chart(page);
  const occupancy = meter("객실 점유율");
  const rating = meter("후기 평점");

  await occupancy.focus();
  await expect(tip).toHaveText(
    "실적 62%, 목표 80%. 부족 구간은 65% 미만이에요.",
  );
  const tipId = await occupancy.getAttribute("aria-describedby");
  await expect(tip).toHaveAttribute("id", tipId ?? "");

  await page.keyboard.press("Tab");
  await expect(rating).toBeFocused();
  await expect(tip).toHaveText(
    "실적 4.6점, 목표 4.8점. 좋음 구간은 4.5점 이상이에요.",
  );

  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
  await expect(rating).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(occupancy).toBeFocused();
  await expect(tip).toHaveText(/^실적 62%/);
});

test("표로 보기는 같은 자료와 달성률을 보여 준다", async ({ page }) => {
  await page.goto("/demos/bullet-chart");
  await page.locator("summary", { hasText: "표로 보기" }).click();
  const table = page.getByRole("table", { name: "12월 지표별 실적과 목표" });
  await expect(table.getByRole("row")).toHaveCount(5);
  for (const name of [
    "매출 1,720만 원 2,000만 원 86%",
    "객실 점유율 62% 80% 77%",
    "후기 평점 4.6점 4.8점 95%",
    "재방문율 24% 22% 109%",
  ]) {
    await expect(table.getByRole("row", { name, exact: true })).toHaveCount(1);
  }
});

test("넓은 화면에서는 이름, 막대, 값 글이 한 줄에 놓인다", async ({ page }) => {
  await page.goto("/demos/bullet-chart");
  const sales = chart(page).meter("매출");
  const name = await box(sales.locator(".bullet-name"));
  const track = await box(sales.locator(".bullet-track"));
  const status = await box(sales.locator(".bullet-status"));
  expect(name.x + name.width).toBeLessThan(track.x);
  expect(track.x + track.width).toBeLessThan(status.x + 1);
  const middle = (item: { y: number; height: number }) =>
    item.y + item.height / 2;
  expect(Math.abs(middle(name) - middle(track))).toBeLessThan(8);
});

test.describe("좁은 화면", () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test("이름은 막대 위로 올라가고 막대가 줄 너비를 거의 다 쓰며 넘침이 없다", async ({
    page,
  }) => {
    await page.goto("/demos/bullet-chart");
    const { meter, tip } = chart(page);
    for (const row of rows) {
      const item = meter(row.name);
      const name = await box(item.locator(".bullet-name"));
      const track = await box(item.locator(".bullet-track"));
      const whole = await box(item);
      expect(name.y + name.height).toBeLessThanOrEqual(track.y + 1);
      expect(track.width).toBeGreaterThan(whole.width * 0.85);
    }

    await meter("재방문율").focus();
    await expect(tip).toBeVisible();
    const tipBox = await box(tip);
    expect(tipBox.x).toBeGreaterThanOrEqual(0);
    expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(320);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
});

test.describe("막대 자라기", () => {
  test("동작 줄이기에서는 움직임 없이 처음부터 최종 길이로 그린다", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/demos/bullet-chart");
    const sales = chart(page).meter("매출");
    const bar = sales.locator(".bullet-bar");
    await expect(bar).toHaveCSS("animation-name", "none");
    const track = await box(sales.locator(".bullet-track"));
    const fill = await box(bar);
    expect(fill.width / track.width).toBeCloseTo(17.2 / 24, 2);
    const target = await box(sales.locator(".bullet-target"));
    const center = target.x + target.width / 2 - track.x;
    expect(center / track.width).toBeCloseTo(20 / 24, 2);
  });

  test("움직임을 허용하면 막대가 자란 뒤 같은 길이에서 멈춘다", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/demos/bullet-chart");
    const sales = chart(page).meter("매출");
    const bar = sales.locator(".bullet-bar");
    await expect(bar).toHaveCSS("animation-name", "bullet-grow");
    const track = await box(sales.locator(".bullet-track"));
    await expect
      .poll(async () => (await box(bar)).width / track.width)
      .toBeCloseTo(17.2 / 24, 2);
  });
});
