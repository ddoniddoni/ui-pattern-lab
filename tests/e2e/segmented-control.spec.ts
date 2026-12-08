import { expect, test, type Locator, type Page } from "@playwright/test";

function controls(page: Page) {
  const group = page.getByRole("radiogroup", { name: "인쇄 방식" });
  return {
    group,
    single: group.getByRole("radio", { name: "단면" }),
    double: group.getByRole("radio", { name: "양면" }),
    booklet: group.getByRole("radio", { name: "소책자" }),
    price: page.locator(".segment-price"),
  };
}

async function expectChecked(radio: Locator) {
  await expect(radio).toHaveAttribute("aria-checked", "true");
  await expect(radio).toHaveAttribute("tabindex", "0");
}

test("누르면 그 방식이 선택되고 예상 가격과 그림 설명이 바뀐다", async ({
  page,
}) => {
  await page.goto("/demos/segmented-control");
  const { group, single, double, booklet, price } = controls(page);

  await expectChecked(double);
  await expect(single).toHaveAttribute("aria-checked", "false");
  await expect(group.locator('[role="radio"][tabindex="0"]')).toHaveCount(1);
  await expect(price).toContainText("양면 인쇄 예상 가격");
  await expect(price.locator("strong")).toHaveText("45,000원");

  await single.click();
  await expectChecked(single);
  await expect(double).toHaveAttribute("aria-checked", "false");
  await expect(double).toHaveAttribute("tabindex", "-1");
  await expect(price.locator("strong")).toHaveText("54,000원");
  await expect(page.locator(".segment-preview figcaption")).toContainText(
    "뒷면이 비어요",
  );

  await booklet.click();
  await expectChecked(booklet);
  await expect(price).toContainText("소책자 인쇄 예상 가격");
  await expect(price.locator("strong")).toHaveText("51,000원");
  await expect(page.locator(".segment-breakdown")).toContainText(
    "제본비 400원 포함",
  );
  await expect(page.getByText("예제라서 실제로 주문하거나")).toBeVisible();
});

test("방향키로 옮기면 바로 고르고 Home과 End로 처음과 끝에 간다", async ({
  page,
}) => {
  await page.goto("/demos/segmented-control");
  const { single, double, booklet, price } = controls(page);

  // 소개 문장을 눌러 Tab의 출발점을 컨트롤 바로 앞에 둔다.
  await page.getByText("골목 산책 안내서").click();
  await page.keyboard.press("Tab");
  await expect(double).toBeFocused();

  await page.keyboard.press("ArrowRight");
  await expect(booklet).toBeFocused();
  await expectChecked(booklet);
  await expect(price.locator("strong")).toHaveText("51,000원");

  // 끝에서 한 번 더 누르면 처음으로 돌아간다.
  await page.keyboard.press("ArrowRight");
  await expect(single).toBeFocused();
  await expectChecked(single);
  await expect(price.locator("strong")).toHaveText("54,000원");

  await page.keyboard.press("ArrowLeft");
  await expectChecked(booklet);
  await page.keyboard.press("Home");
  await expect(single).toBeFocused();
  await expectChecked(single);
  await page.keyboard.press("End");
  await expect(booklet).toBeFocused();
  await expectChecked(booklet);
  await page.keyboard.press("ArrowUp");
  await expectChecked(double);
  await expect(price.locator("strong")).toHaveText("45,000원");

  // 선택한 칸 하나만 Tab 순서에 있으므로 한 번 더 누르면 묶음을 빠져나간다.
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radiogroup").locator(":focus")).toHaveCount(0);
});

test("동작 줄이기에서는 선택 표시가 고른 칸으로 바로 옮겨 간다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/segmented-control");
  const { single, double, booklet } = controls(page);
  const track = page.locator(".segment-field > .segment-track");
  const indicator = track.locator(".segment-indicator");
  await expect(track).toHaveAttribute("data-placed", "");
  await expect(indicator).toHaveCSS("transition-duration", "0s");

  for (const radio of [double, booklet, single]) {
    await radio.click();
    await expectChecked(radio);
    const mark = await indicator.boundingBox();
    const item = await radio.boundingBox();
    expect(mark && item).toBeTruthy();
    expect(Math.abs(mark!.x - item!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(mark!.width - item!.width)).toBeLessThanOrEqual(1);
  }
});

test("320px에서는 한 줄을 유지하고 넘치는 문구 대신 아이콘만 남긴다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/demos/segmented-control");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const { group, single, double, booklet, price } = controls(page);
  const field = page.locator(".segment-field");

  await expect(field).toHaveAttribute("data-compact", "true");
  await expect(single).toHaveAttribute("title", "단면");

  const boxes = await Promise.all(
    [single, double, booklet].map((radio) => radio.boundingBox()),
  );
  for (const box of boxes) {
    expect(box).toBeTruthy();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(Math.abs(box!.y - boxes[0]!.y)).toBeLessThanOrEqual(1);
  }
  const groupBox = await group.boundingBox();
  const cardBox = await page.locator(".segment-card").boundingBox();
  expect(groupBox!.x + groupBox!.width).toBeLessThanOrEqual(
    cardBox!.x + cardBox!.width,
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );

  // 아이콘만 남아도 이름으로 고를 수 있다.
  await booklet.click();
  await expectChecked(booklet);
  await expect(price).toContainText("소책자 인쇄 예상 가격");

  // 넓어지면 문구가 다시 보인다.
  await page.setViewportSize({ width: 1024, height: 720 });
  await expect(field).not.toHaveAttribute("data-compact");
  await expect(group.getByText("소책자", { exact: true })).toBeVisible();
});
