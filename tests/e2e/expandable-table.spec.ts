import { expect, test, type Page } from "@playwright/test";

// 데모 데이터: 골목 인쇄소 주문 8건. 처음에는 주문 번호 내림차순이고
// 2412만 펼쳐 둔다.
// 금액: 2412 36,000 / 2407 41,000 / 2410 52,000 / 2409 64,000 /
// 2408 88,000 / 2411 99,000 / 2405 125,000 / 2406 248,000
function parts(page: Page) {
  const root = page.locator(".expandable-table");
  const list = page.getByRole("list", {
    name: "골목 인쇄소 12월 주문",
    exact: true,
  });
  return {
    root,
    count: root.locator(".xtable-count"),
    live: root.locator('[role="status"]'),
    rowHeads: root.locator(".xtable-table tbody th[scope='row']"),
    bodyRows: root.locator(".xtable-table tbody > tr"),
    details: root.locator(".xtable-detail"),
    header: (name: string) =>
      page.getByRole("columnheader", { name, exact: true }),
    sortButton: (name: string) =>
      page.getByRole("button", { name, exact: true }),
    expandAll: page.getByRole("button", { name: "모두 펼치기", exact: true }),
    collapseAll: page.getByRole("button", { name: "모두 접기", exact: true }),
    cards: list.locator(":scope > li"),
    sortSelect: page.getByRole("combobox", { name: "정렬", exact: true }),
  };
}

function toggle(page: Page, id: string) {
  return page.getByRole("button", {
    name: `주문 ${id} 세부 보기`,
    exact: true,
  });
}

// 표 몸통의 행을 차례로 "row:번호" 또는 "detail:번호"로 읽는다.
function rowOrder(page: Page) {
  return parts(page).bodyRows.evaluateAll((rows) =>
    rows.map((row) => {
      const element = row as HTMLElement;
      return element.dataset.detail
        ? `detail:${element.dataset.detail}`
        : `row:${element.dataset.row}`;
    }),
  );
}

test("펼침 버튼으로 바로 아래 행에 세부 내용을 열고 닫으며 aria-controls로 잇는다", async ({
  page,
}) => {
  await page.goto("/demos/expandable-table");
  const view = parts(page);

  await expect(view.root).toHaveAttribute("data-layout", "table");
  await expect(view.rowHeads).toHaveText([
    "2412",
    "2411",
    "2410",
    "2409",
    "2408",
    "2407",
    "2406",
    "2405",
  ]);
  await expect(view.header("주문 번호")).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  await expect(toggle(page, "2412")).toHaveAttribute("aria-expanded", "true");
  await expect(view.count).toHaveText("8건 중 1건 펼침");
  await expect(page.getByText("예제라서 실제 주문 시스템에")).toBeVisible();

  const button = toggle(page, "2409");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(button).not.toHaveAttribute("aria-controls");
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(view.count).toHaveText("8건 중 2건 펼침");

  const controls = await button.getAttribute("aria-controls");
  expect(controls).toBeTruthy();
  const detail = page.locator(`[id="${controls}"]`);
  await expect(detail).toHaveAttribute("data-detail", "2409");
  await expect(detail.locator("td")).toHaveAttribute("colspan", "6");
  await expect(
    view.root.locator('tbody > tr[data-row="2409"] + tr'),
  ).toHaveAttribute("data-detail", "2409");
  for (const name of ["옵션", "시안 이력", "배송지"]) {
    await expect(
      detail.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  await expect(detail).toContainText("아트지 250g");
  await expect(detail).toContainText("2차 시안");
  await expect(detail).toContainText("골목 1길 8, 카페 소담");

  // 키보드로도 접고 펼친다.
  await button.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(button).not.toHaveAttribute("aria-controls");
  await expect(view.root.locator('[data-detail="2409"]')).toHaveCount(0);
  await button.press("Space");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(view.details).toHaveCount(2);
});

test("모두 펼치기와 모두 접기로 한 번에 바꾸고 펼쳐도 고정한 열 너비는 그대로다", async ({
  page,
}) => {
  await page.goto("/demos/expandable-table");
  const view = parts(page);
  const fixedWidths = async () => {
    const widths = await view.root
      .locator(".xtable-table thead th")
      .evaluateAll((cells) => cells.map((cell) => cell.clientWidth));
    // 품목 열(세 번째)은 남는 너비를 나눠 가지므로 너비를 고정한 열만 비교한다.
    return widths.filter((_, index) => index !== 2);
  };
  await expect(view.root.locator(".xtable-table thead th")).toHaveCount(6);
  const before = await fixedWidths();

  await expect(view.collapseAll).not.toHaveAttribute("aria-disabled");
  await view.expandAll.click();
  await expect(view.details).toHaveCount(8);
  await expect(view.root.locator('[aria-expanded="true"]')).toHaveCount(8);
  await expect(view.count).toHaveText("8건 중 8건 펼침");
  await expect(view.live).toHaveText("8건을 모두 펼쳤어요.");
  await expect(view.expandAll).toHaveAttribute("aria-disabled", "true");
  await expect(view.expandAll).toBeFocused();
  expect(await fixedWidths()).toEqual(before);

  // 시안 이력이 긴 주문은 그 세부 행만 높아진다.
  const longDetail = await view.root
    .locator('[data-detail="2406"]')
    .boundingBox();
  const shortDetail = await view.root
    .locator('[data-detail="2411"]')
    .boundingBox();
  expect(longDetail && shortDetail).toBeTruthy();
  expect(longDetail!.height).toBeGreaterThan(shortDetail!.height);

  await view.collapseAll.click();
  await expect(view.details).toHaveCount(0);
  await expect(view.count).toHaveText("8건 중 0건 펼침");
  await expect(view.live).toHaveText("모두 접었어요.");
  await expect(view.collapseAll).toHaveAttribute("aria-disabled", "true");
  await expect(view.expandAll).not.toHaveAttribute("aria-disabled");
  expect(await fixedWidths()).toEqual(before);
});

test("정렬을 바꿔도 펼친 행은 펼친 채로 자기 행을 따라간다", async ({
  page,
}) => {
  await page.goto("/demos/expandable-table");
  const view = parts(page);

  await toggle(page, "2406").click();
  await expect(view.details).toHaveCount(2);

  await view.sortButton("금액").click();
  await expect(view.header("금액")).toHaveAttribute("aria-sort", "ascending");
  await expect(view.header("주문 번호")).not.toHaveAttribute("aria-sort");
  await expect(view.live).toHaveText("금액 오름차순으로 정렬했어요.");
  expect(await rowOrder(page)).toEqual([
    "row:2412",
    "detail:2412",
    "row:2407",
    "row:2410",
    "row:2409",
    "row:2408",
    "row:2411",
    "row:2405",
    "row:2406",
    "detail:2406",
  ]);

  await view.sortButton("금액").press("Enter");
  await expect(view.header("금액")).toHaveAttribute("aria-sort", "descending");
  await expect(view.live).toHaveText("금액 내림차순으로 정렬했어요.");
  expect(await rowOrder(page)).toEqual([
    "row:2406",
    "detail:2406",
    "row:2405",
    "row:2411",
    "row:2408",
    "row:2409",
    "row:2410",
    "row:2407",
    "row:2412",
    "detail:2412",
  ]);
  await expect(toggle(page, "2406")).toHaveAttribute("aria-expanded", "true");
  await expect(toggle(page, "2412")).toHaveAttribute("aria-expanded", "true");
  await expect(view.count).toHaveText("8건 중 2건 펼침");

  await view.sortButton("수량").click();
  await expect(view.header("수량")).toHaveAttribute("aria-sort", "ascending");
  await expect(view.rowHeads).toHaveText([
    "2409",
    "2405",
    "2406",
    "2411",
    "2412",
    "2407",
    "2410",
    "2408",
  ]);
});

test("640px보다 좁으면 카드 목록으로 바꾸고 펼친 상태, 정렬, 포커스를 이어 간다", async ({
  page,
}) => {
  await page.goto("/demos/expandable-table");
  const view = parts(page);

  const button = toggle(page, "2409");
  await button.click();
  await expect(button).toBeFocused();

  await page.setViewportSize({ width: 600, height: 800 });
  await expect(view.root).toHaveAttribute("data-layout", "cards");
  await expect(view.root.locator(".xtable-table")).toHaveCount(0);
  await expect(view.cards).toHaveCount(8);
  expect(
    await view.cards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLElement).dataset.row),
    ),
  ).toEqual(["2412", "2411", "2410", "2409", "2408", "2407", "2406", "2405"]);
  // 표에서 누른 펼침 버튼의 포커스가 같은 주문의 카드 버튼으로 옮겨 온다.
  await expect(toggle(page, "2409")).toBeFocused();
  await expect(toggle(page, "2409")).toHaveAttribute("aria-expanded", "true");
  await expect(toggle(page, "2412")).toHaveAttribute("aria-expanded", "true");
  const controls = await toggle(page, "2409").getAttribute("aria-controls");
  await expect(page.locator(`[id="${controls}"]`)).toContainText(
    "골목 1길 8, 카페 소담",
  );

  await toggle(page, "2411").click();
  await expect(toggle(page, "2411")).toHaveAttribute("aria-expanded", "true");
  await expect(view.count).toHaveText("8건 중 3건 펼침");

  await expect(view.sortSelect).toHaveValue("id:descending");
  await view.sortSelect.selectOption("amount:descending");
  await expect(view.live).toHaveText("금액 내림차순으로 정렬했어요.");
  expect(
    await view.cards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLElement).dataset.row),
    ),
  ).toEqual(["2406", "2405", "2411", "2408", "2409", "2410", "2407", "2412"]);

  await page.setViewportSize({ width: 320, height: 720 });
  await expect(view.root).toHaveAttribute("data-layout", "cards");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  for (const target of [
    toggle(page, "2406"),
    view.expandAll,
    view.collapseAll,
    view.sortSelect,
  ]) {
    const box = await target.boundingBox();
    expect(box).toBeTruthy();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(view.root).toHaveAttribute("data-layout", "table");
  await expect(view.sortSelect).toHaveCount(0);
  await expect(view.header("금액")).toHaveAttribute("aria-sort", "descending");
  await expect(view.details).toHaveCount(3);
  for (const id of ["2409", "2411", "2412"]) {
    await expect(toggle(page, id)).toHaveAttribute("aria-expanded", "true");
  }
});

test("동작 줄이기에서는 세부 내용이 움직임 없이 바로 열린다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/expandable-table");

  await toggle(page, "2409").click();
  const body = page.locator('[data-detail="2409"] .xtable-detail-body');
  await expect(body).toBeVisible();
  await expect(body).toHaveCSS("animation-name", "none");
  const chevron = toggle(page, "2409").locator(".xtable-chevron");
  await expect(chevron).toHaveCSS("transition-duration", "0s");
});
