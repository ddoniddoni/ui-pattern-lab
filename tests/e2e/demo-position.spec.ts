import { expect, test, type Locator } from "@playwright/test";

async function position(control: Locator) {
  return control.evaluate((element) => {
    const { x, y } = element.getBoundingClientRect();
    return { x, y, scroll: window.scrollY };
  });
}

test("콤보박스의 열기, 필터링, 선택과 지우기 중 입력 좌표가 유지된다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/demos/combobox?theme=dark");
  const input = page.getByRole("combobox", { name: "공간 검색" });
  const list = page.getByRole("listbox");
  await expect(input).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const start = await position(input);
  await input.click();
  await expect(list).toBeVisible();
  expect(await position(input)).toEqual(start);
  for (const query of ["기록", "디지털", "z", ""]) {
    await input.fill(query);
    if (query === "z")
      await expect(page.getByText("일치하는 공간이 없습니다.")).toBeVisible();
    expect(await position(input)).toEqual(start);
  }
  await input.press("ArrowUp");
  await expect(
    page.getByRole("option", { name: "영상 편집실" }),
  ).toBeInViewport({ ratio: 0.99 });
  await input.press("Enter");
  await expect(input).toHaveValue("영상 편집실");
  await expect(list).toBeHidden();
  expect(await position(input)).toEqual(start);
  await input.click();
  await expect(list).toBeVisible();
  await page.getByRole("button", { name: "지우기" }).click();
  await expect(input).toBeFocused();
  await expect(page.getByRole("option")).toHaveCount(6);
  expect(await position(input)).toEqual(start);
  await input.press("Escape");
  await expect(input).toHaveAttribute("aria-expanded", "false");
  expect(await position(input)).toEqual(start);
});

test("스크롤에 따라 팝업 방향이 바뀌고 좁은 화면에서는 목록 안에서 이동한다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 420 });
  await page.goto("/patterns/combobox");
  const input = page.getByRole("combobox", { name: "공간 검색" });
  const list = page.getByRole("listbox");
  await input.evaluate((field) => field.scrollIntoView({ block: "end" }));
  await input.focus();
  await expect(list).toBeInViewport({ ratio: 0.99 });
  const above = await list.boundingBox();
  expect(above!.y + above!.height).toBeLessThan((await input.boundingBox())!.y);
  await input.evaluate((field) => field.scrollIntoView({ block: "start" }));
  await expect(list).toBeInViewport({ ratio: 0.99 });
  const field = await input.boundingBox();
  expect((await list.boundingBox())!.y).toBeGreaterThan(
    field!.y + field!.height,
  );
  await page.setViewportSize({ width: 375, height: 230 });
  await input.evaluate((field) => field.scrollIntoView({ block: "center" }));
  await expect(list).toBeInViewport({ ratio: 0.99 });
  const start = await position(input);
  await input.press("ArrowUp");
  await expect(
    page.getByRole("option", { name: "영상 편집실" }),
  ).toBeInViewport({ ratio: 0.99 });
  expect(await position(input)).toEqual(start);
  await input.press("Tab");
  await expect(list).toBeHidden();
});

test("화면 아래쪽의 팝오버는 버튼 위에 열리고 스크롤을 따라 이동한다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 420 });
  await page.goto("/patterns/popover");
  const trigger = page.getByRole("button", { name: "라벨 색상" });
  const color = page.getByRole("button", { name: "보라" });
  await trigger.evaluate((button) => button.scrollIntoView({ block: "end" }));
  await trigger.focus();
  await trigger.press("Enter");
  await expect(color).toBeInViewport({ ratio: 0.99 });
  expect((await color.boundingBox())!.y).toBeLessThan(
    (await trigger.boundingBox())!.y,
  );
  await trigger.evaluate((button) => button.scrollIntoView({ block: "start" }));
  await expect(color).toBeInViewport({ ratio: 0.99 });
  expect((await color.boundingBox())!.y).toBeGreaterThan(
    (await trigger.boundingBox())!.y,
  );
  await color.click();
  await expect(trigger).toBeFocused();
});

test("검색 결과와 검증 메시지가 달라져도 조작 중인 필드가 움직이지 않는다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/demos/data-table");
  const search = page.getByRole("searchbox");
  await search.focus();
  const searchStart = await position(search);
  await search.fill("없음");
  await expect(page.getByText("조건에 맞는 자료가 없습니다.")).toBeVisible();
  expect(await position(search)).toEqual(searchStart);

  await page.goto("/demos/filter-chips");
  const chip = page.getByRole("button", { name: "인쇄" });
  const chipStart = await position(chip);
  await chip.click();
  await page.getByRole("button", { name: "사진" }).click();
  expect(await position(chip)).toEqual(chipStart);

  await page.goto("/demos/form-validation");
  const name = page.getByLabel(/참가자 이름/);
  const email = page.getByLabel(/이메일/);
  const nameStart = await position(name);
  const emailStart = await position(email);
  await page.getByRole("button", { name: "참가 신청" }).click();
  expect(await position(name)).toEqual(nameStart);
  await name.fill("다온");
  expect(await position(email)).toEqual(emailStart);
});
