import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 320, height: 740 }, reducedMotion: "reduce" });

const original = [
  "물 한 잔",
  "스트레칭",
  "가벼운 산책",
  "아침 식사",
  "할 일 정리",
];

function handle(page: Page, label: string) {
  return page.getByRole("button", { name: label + " 순서 변경", exact: true });
}

async function drag(page: Page, from: string, to: string) {
  const start = (await handle(page, from).boundingBox())!;
  const end = (await handle(page, to).boundingBox())!;
  const x = start.x + start.width / 2;
  await page.mouse.move(x, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, end.y + end.height / 2, { steps: 8 });
}

test("위로 드래그하면 이웃이 자리를 비우고 시작 시간과 순서가 바뀐다", async ({
  page,
}) => {
  await page.goto("/demos/reorderable-list");
  const list = page.getByRole("list", { name: "아침 루틴" });
  const bounds = await list.boundingBox();
  const first = handle(page, original[0]);
  const second = handle(page, original[1]);
  const slot = (await second.boundingBox())!;
  await drag(page, original[2], original[0]);
  await expect(handle(page, original[2])).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(list.locator("strong")).toHaveText(original);
  expect(Math.abs((await first.boundingBox())!.y - slot.y)).toBeLessThan(1);
  await page.mouse.up();
  await expect(list.locator("strong")).toHaveText([
    original[2],
    original[0],
    original[1],
    original[3],
    original[4],
  ]);
  await expect(list.locator("time")).toHaveText([
    "07:00",
    "07:20",
    "07:25",
    "07:35",
    "07:55",
  ]);
  expect(await list.boundingBox()).toEqual(bounds);
  await expect(handle(page, original[2])).toBeFocused();
  await page.getByRole("button", { name: "되돌리기" }).click();
  await expect(list.locator("strong")).toHaveText(original);
  await expect(list.locator("time")).toHaveText([
    "07:00",
    "07:05",
    "07:15",
    "07:35",
    "07:55",
  ]);
});

test("Escape와 포인터 취소는 순서를 복원하고 다시 아래로 끌 수 있다", async ({
  page,
}) => {
  await page.goto("/demos/reorderable-list");
  const rows = page.locator(".routine-step strong");
  const first = handle(page, original[0]);
  await drag(page, original[0], original[4]);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(rows).toHaveText(original);
  await drag(page, original[0], original[2]);
  await first.dispatchEvent("pointercancel");
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "되돌리기" })).toBeDisabled();
  await drag(page, original[0], original[4]);
  await page.mouse.up();
  await expect(rows).toHaveText([...original.slice(1), original[0]]);
  await expect(first).toBeFocused();
});

test("키보드로 이동하고 확정해도 포커스가 선택한 항목에 남는다", async ({
  page,
}) => {
  await page.goto("/demos/reorderable-list");
  const middle = handle(page, original[2]);
  const status = page.getByRole("status");
  const rows = page.locator(".routine-step strong");
  await middle.press("Space");
  await middle.press("Home");
  await middle.press("ArrowUp");
  await expect(status).toContainText("1번째");
  await middle.press("ArrowDown");
  await expect(status).toContainText("2번째");
  await middle.press("Escape");
  await expect(rows).toHaveText(original);
  await middle.press("End");
  await middle.press("ArrowDown");
  await expect(status).toContainText("5번째");
  await middle.press("Enter");
  await expect(middle).toBeFocused();
  await expect(rows.last()).toHaveText(original[2]);
  await expect(status).toContainText("5번째로 옮겼어요");
  await middle.press("Home");
  await middle.press("Space");
  await expect(rows.first()).toHaveText(original[2]);
  await expect(middle).toBeFocused();
});

test("낮은 화면에서 키보드로 이동하고 취소해도 선택한 손잡이가 보인다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 345 });
  await page.goto("/demos/reorderable-list");
  const first = handle(page, original[0]);
  await first.focus();
  await page.keyboard.press("End");
  await expect(first).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(first).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Home");
  await expect(first).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(first).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".routine-step strong").last()).toHaveText(
    original[0],
  );
});

test("두 손잡이를 차례로 누르고 테마를 바꿔도 순서를 유지한다", async ({
  page,
}) => {
  await page.goto("/patterns/reorderable-list");
  const source = handle(page, original[3]);
  const rows = page.locator(".routine-step strong");
  await source.click();
  await expect(source).toHaveAttribute("aria-pressed", "true");
  await handle(page, original[1]).click();
  await expect(rows.nth(1)).toHaveText(original[3]);
  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(page.locator(".demo-root")).toHaveAttribute(
    "data-demo-theme",
    "dark",
  );
  await expect(rows.nth(1)).toHaveText(original[3]);
  await page.getByRole("button", { name: "초기화" }).click();
  await expect(rows).toHaveText(original);
  await expect(page.locator(".demo-root")).toHaveAttribute(
    "data-demo-theme",
    "dark",
  );
  await expect(page.getByRole("button", { name: "되돌리기" })).toBeDisabled();
});
