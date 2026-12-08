import { expect, test, type Page } from "@playwright/test";

// 조각이 바뀔 때 움직임 없이 바로 자리를 잡게 한다.
test.use({ reducedMotion: "reduce" });

const names = {
  card: "명함, 152건, 38%",
  flyer: "전단지, 93건, 23%",
  sticker: "스티커, 62건, 15%",
  poster: "포스터, 46건, 12%",
  booklet: "책자, 27건, 7%",
  other: "기타, 21건, 5%, 3개 항목 묶음",
};
// 조각이 시작하는 누적 주문 수와 조각의 주문 수. 합계는 401건이다.
const arcs = {
  명함: [0, 152],
  전단지: [152, 93],
  스티커: [245, 62],
  포스터: [307, 46],
  책자: [353, 27],
  기타: [380, 21],
} as const;

function donut(page: Page) {
  const legend = page.getByRole("list", {
    name: "이번 달 주문 종류 비율 항목",
    exact: true,
  });
  const center = page.locator(".donut-center");
  return {
    legend,
    key: (name: string) => legend.getByRole("button", { name, exact: true }),
    ring: page.getByRole("img", { name: /^이번 달 주문 종류 비율, 합계/ }),
    center,
    centerName: center.locator(".donut-center-name"),
    centerValue: center.locator(".donut-center-value"),
    centerSub: center.locator(".donut-center-sub"),
    status: page.locator(".donut").getByRole("status"),
  };
}

// 조각 가운데 지점의 화면 좌표. 고리는 200 단위 viewBox에서 반지름 54부터 84까지다.
async function slicePoint(page: Page, name: keyof typeof arcs) {
  const box = await page.locator(".donut-ring").boundingBox();
  if (!box) throw new Error("고리를 찾을 수 없습니다.");
  const [start, value] = arcs[name];
  const angle = -Math.PI / 2 + ((start + value / 2) / 401) * Math.PI * 2;
  const scale = box.width / 200;
  return {
    x: box.x + (100 + 69 * Math.cos(angle)) * scale,
    y: box.y + (100 + 69 * Math.sin(angle)) * scale,
  };
}

test("범례는 방향키로 옮기며 고르고 Tab은 버튼 하나만 받는다", async ({
  page,
}) => {
  await page.goto("/demos/donut-chart");
  const view = donut(page);
  await expect(view.legend.getByRole("button")).toHaveCount(6);
  await expect(view.legend).toHaveAccessibleDescription(
    "항목을 누르거나 위아래 방향키로 옮겨 고르세요. 고른 항목을 다시 누르면 합계로 돌아가요.",
  );
  await expect(view.centerName).toHaveText("합계");
  await expect(view.centerValue).toHaveText("401건");
  await expect(view.centerSub).toHaveText("6개 항목");
  await expect(view.legend.locator('button[tabindex="0"]')).toHaveCount(1);

  // 표로 보기 버튼 다음 Tab은 범례의 첫 버튼으로 간다. 고리 조각은 초점을 받지 않는다.
  await page.getByRole("button", { name: "표로 보기", exact: true }).focus();
  await page.keyboard.press("Tab");
  const card = view.key(names.card);
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute("aria-pressed", "false");

  await page.keyboard.press("ArrowDown");
  const flyer = view.key(names.flyer);
  await expect(flyer).toBeFocused();
  await expect(flyer).toHaveAttribute("aria-pressed", "true");
  await expect(flyer).toHaveAttribute("tabindex", "0");
  await expect(card).toHaveAttribute("tabindex", "-1");
  await expect(view.centerName).toHaveText("전단지");
  await expect(view.centerValue).toHaveText("23%");
  await expect(view.centerSub).toHaveText("93건");
  await expect(view.status).toHaveText("전단지, 93건, 23%");
  await expect(page.locator('.donut-slice[data-state="selected"]')).toHaveCount(
    1,
  );

  await page.keyboard.press("ArrowRight");
  await expect(view.key(names.sticker)).toBeFocused();
  await page.keyboard.press("End");
  const other = view.key(names.other);
  await expect(other).toBeFocused();
  await expect(other).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowDown");
  await expect(other).toBeFocused();

  await page.keyboard.press("Home");
  await expect(card).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute("aria-pressed", "true");

  // 고른 버튼을 다시 누르면 합계로 돌아가고 Tab 자리는 그 버튼에 남는다.
  await page.keyboard.press("Enter");
  await expect(card).toHaveAttribute("aria-pressed", "false");
  await expect(card).toHaveAttribute("tabindex", "0");
  await expect(view.centerName).toHaveText("합계");
  await expect(view.status).toHaveText("고른 항목 없음, 합계 401건");
  await page.keyboard.press("Space");
  await expect(card).toHaveAttribute("aria-pressed", "true");
});

test("조각을 누르면 바깥으로 나오고 다시 누르면 합계로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/donut-chart");
  const view = donut(page);
  await expect(view.ring).toHaveAccessibleName(
    "이번 달 주문 종류 비율, 합계 401건: 명함 38%, 전단지 23%, 스티커 15%, 포스터 12%, 책자 7%, 기타 5%",
  );
  const selected = page.locator('.donut-slice[data-state="selected"]');
  await expect(selected).toHaveCount(0);

  const point = await slicePoint(page, "스티커");
  await page.mouse.click(point.x, point.y);
  await expect(view.key(names.sticker)).toHaveAttribute("aria-pressed", "true");
  await expect(view.centerName).toHaveText("스티커");
  await expect(view.centerValue).toHaveText("15%");
  await expect(view.centerSub).toHaveText("62건");
  await expect(view.center).not.toHaveAttribute("data-preview");
  await expect(selected).toHaveCount(1);
  await expect(selected).not.toHaveCSS("transform", "none");
  await expect(view.status).toHaveText("스티커, 62건, 15%");

  // 바깥으로 나온 조각도 같은 자리를 누르면 다시 눌린다.
  await page.mouse.click(point.x, point.y);
  await expect(view.key(names.sticker)).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(selected).toHaveCount(0);
  await expect(view.centerName).toHaveText("합계");
  await expect(view.centerValue).toHaveText("401건");
  await expect(view.status).toHaveText("고른 항목 없음, 합계 401건");

  const big = await slicePoint(page, "명함");
  await page.mouse.click(big.x, big.y);
  await expect(view.key(names.card)).toHaveAttribute("aria-pressed", "true");
  await expect(view.centerName).toHaveText("명함");
  await expect(view.centerValue).toHaveText("38%");
  await expect(view.centerSub).toHaveText("152건");
});

test("마우스를 올리면 미리 보여 주고 떠나면 고른 항목으로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/donut-chart");
  const view = donut(page);
  const card = view.key(names.card);
  await card.click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(view.centerName).toHaveText("명함");

  const poster = view.key(names.poster);
  await poster.hover();
  await expect(view.center).toHaveAttribute("data-preview", "true");
  await expect(view.centerName).toHaveText("포스터");
  await expect(view.centerValue).toHaveText("12%");
  await expect(poster).toHaveAttribute("data-preview", "true");
  await expect(poster).toHaveAttribute("aria-pressed", "false");
  await expect(card).toHaveAttribute("aria-pressed", "true");
  // 미리보기는 알림 영역을 바꾸지 않는다.
  await expect(view.status).toHaveText("명함, 152건, 38%");

  const point = await slicePoint(page, "책자");
  await page.mouse.move(point.x, point.y);
  await expect(view.centerName).toHaveText("책자");
  await expect(view.centerSub).toHaveText("27건");
  await expect(page.locator('.donut-slice[data-state="preview"]')).toHaveCount(
    1,
  );
  await expect(poster).not.toHaveAttribute("data-preview");

  await page.mouse.move(0, 0);
  await expect(view.centerName).toHaveText("명함");
  await expect(view.center).not.toHaveAttribute("data-preview");
  await expect(page.locator('.donut-slice[data-state="preview"]')).toHaveCount(
    0,
  );
});

test("작은 항목은 기타로 묶이고 기타를 고르면 묶인 항목이 펼쳐진다", async ({
  page,
}) => {
  await page.goto("/demos/donut-chart");
  const view = donut(page);
  await expect(
    view.legend.getByRole("button", { name: /^(현수막|봉투|엽서),/ }),
  ).toHaveCount(0);
  const members = page.getByRole("list", {
    name: "기타에 묶은 항목",
    exact: true,
  });
  await expect(members).toHaveCount(0);

  const other = view.key(names.other);
  await other.click();
  await expect(other).toHaveAttribute("aria-pressed", "true");
  await expect(view.centerName).toHaveText("기타");
  await expect(view.centerValue).toHaveText("5%");
  await expect(view.centerSub).toHaveText("21건");
  await expect(page.locator(".donut-members")).toContainText(
    "3%보다 작은 3개 항목을 기타로 묶었어요",
  );
  // 묶인 항목의 비율도 반올림한 합이 기타의 5%와 같다.
  await expect(members.getByRole("listitem")).toHaveText([
    /현수막\s*10건\s*2%/,
    /봉투\s*7건\s*2%/,
    /엽서\s*4건\s*1%/,
  ]);
  await expect(view.status).toHaveText(
    "기타, 21건, 5%, 3개 항목 묶음. 묶은 항목: 현수막, 봉투, 엽서",
  );

  const point = await slicePoint(page, "기타");
  await page.mouse.click(point.x, point.y);
  await expect(other).toHaveAttribute("aria-pressed", "false");
  await expect(members).toHaveCount(0);
});

test("표로 보기는 같은 값을 표로 바꾸고 백분율 합은 100이다", async ({
  page,
}) => {
  await page.goto("/demos/donut-chart");
  const view = donut(page);
  await view.key(names.flyer).click();
  await page.getByRole("button", { name: "표로 보기", exact: true }).click();

  const back = page.getByRole("button", { name: "차트로 보기", exact: true });
  await expect(back).toBeFocused();
  await expect(view.ring).toHaveCount(0);
  await expect(view.legend).toHaveCount(0);
  const table = page.getByRole("table", {
    name: "이번 달 주문 종류 비율, 합계 401건",
    exact: true,
  });
  // 머리글 1행, 조각 6행, 기타에 묶인 3행, 합계 1행
  await expect(table.getByRole("row")).toHaveCount(11);
  await expect(table.getByRole("columnheader")).toHaveText([
    "항목",
    "주문",
    "비율",
  ]);
  const current = table.locator("tr[aria-current]");
  await expect(current).toHaveCount(1);
  await expect(current).toContainText("전단지");
  await expect(current).toContainText("93건");
  await expect(current).toContainText("23%");
  await expect(
    table.getByRole("rowheader", { name: "기타 중 현수막", exact: true }),
  ).toHaveCount(1);
  await expect(
    table.getByRole("row", { name: "포스터 46건 12%", exact: true }),
  ).toHaveCount(1);
  await expect(table.locator("tfoot")).toContainText("401건");
  await expect(table.locator("tfoot")).toContainText("100%");

  // 그냥 반올림하면 99%가 되지만 나머지가 큰 포스터가 1%를 더 받아 100%가 된다.
  const percents = await table
    .locator("tbody tr:not([data-member]) td:last-child")
    .allTextContents();
  expect(percents).toEqual(["38%", "23%", "15%", "12%", "7%", "5%"]);
  expect(percents.reduce((sum, text) => sum + parseInt(text, 10), 0)).toBe(100);

  await back.click();
  await expect(
    page.getByRole("button", { name: "표로 보기", exact: true }),
  ).toBeFocused();
  await expect(view.key(names.flyer)).toHaveAttribute("aria-pressed", "true");
  await expect(view.centerName).toHaveText("전단지");
});

test("넓은 화면은 고리 옆에 범례를 두고 동작 줄이기에서는 움직임이 없다", async ({
  page,
}) => {
  await page.goto("/demos/donut-chart");
  const view = donut(page);
  const ring = await view.ring.boundingBox();
  const legend = await view.legend.boundingBox();
  if (!ring || !legend) throw new Error("고리나 범례를 찾을 수 없습니다.");
  expect(legend.x).toBeGreaterThanOrEqual(ring.x + ring.width - 1);

  const slice = page.locator(".donut-slice").first();
  await expect(slice).toHaveCSS("animation-name", "none");
  await expect(slice).toHaveCSS("transition-duration", "0s");
});

test.describe("좁은 화면", () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test("고리 아래에 범례가 놓이고 넘침이 없으며 버튼은 44px 이상이다", async ({
    page,
  }) => {
    await page.goto("/demos/donut-chart");
    const view = donut(page);
    const ring = await view.ring.boundingBox();
    const legend = await view.legend.boundingBox();
    if (!ring || !legend) throw new Error("고리나 범례를 찾을 수 없습니다.");
    expect(legend.y).toBeGreaterThanOrEqual(ring.y + ring.height - 1);

    const heights = await view.legend
      .getByRole("button")
      .evaluateAll((buttons) =>
        buttons.map((button) => button.getBoundingClientRect().height),
      );
    expect(heights).toHaveLength(6);
    for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);

    await view.key(names.other).click();
    await expect(page.locator(".donut-members")).toBeVisible();
    const width = () =>
      page.evaluate(() => document.documentElement.scrollWidth);
    expect(await width()).toBe(320);

    const toggle = page.getByRole("button", { name: "표로 보기", exact: true });
    const box = await toggle.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await toggle.click();
    await expect(page.getByRole("table")).toBeVisible();
    expect(await width()).toBe(320);
  });
});
