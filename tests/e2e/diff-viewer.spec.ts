import { expect, test, type Page } from "@playwright/test";

// 데모 데이터: 2차 시안 24줄, 3차 시안 25줄.
// 바뀐 묶음 세 곳: 커피 가격과 메뉴(삭제 3, 추가 4), 안내 끝부분(삭제 2, 추가 1),
// 마지막 줄(추가 1). 사이의 변경 없는 16줄은 앞뒤 2줄씩 남기고 12줄을 접는다.
function viewer(page: Page) {
  const root = page.locator(".diff-viewer");
  return {
    root,
    table: root.locator(".diff-table"),
    heads: root.locator(".diff-table thead th"),
    summary: root.locator(".diff-summary"),
    position: root.locator(".diff-position"),
    modes: page.getByRole("radiogroup", { name: "보기 방식" }),
    split: page.getByRole("radio", { name: "나란히" }),
    unified: page.getByRole("radio", { name: "한 줄" }),
    prev: page.getByRole("button", { name: "이전 변경" }),
    next: page.getByRole("button", { name: "다음 변경" }),
    fold: page.getByRole("button", { name: "변경 없는 12줄 펼치기" }),
    block: (id: string) => root.locator(`tbody[data-block="${id}"]`),
    insWords: root.locator("ins.diff-word"),
    delWords: root.locator("del.diff-word"),
  };
}

test("줄과 낱말 단위로 비교하고 위쪽에 추가와 삭제 줄 수를 요약한다", async ({
  page,
}) => {
  await page.goto("/demos/diff-viewer");
  const view = viewer(page);

  await expect(view.summary).toHaveText("추가 6줄, 삭제 5줄");
  await expect(view.position).toHaveText("바뀐 곳 3곳");
  await expect(view.root.locator("tbody[data-change]")).toHaveCount(3);

  // 가격은 숫자만, 메뉴 이름은 바뀐 낱말만 강조한다.
  await expect(view.delWords).toHaveText([
    "4,500",
    "5,000",
    "바닐라",
    "5,500",
    "9",
  ]);
  await expect(view.insWords).toHaveText([
    "4,800",
    "5,300",
    "흑당",
    "5,800",
    "8",
  ]);
  // 닮은 줄이 없는 추가와 삭제는 줄 전체를 감싼다.
  await expect(view.root.locator("ins.diff-whole")).toHaveText([
    "말차 라테 6,000원",
    "12월 24일과 25일은 오후 6시에 문을 닫아요.",
  ]);
  await expect(view.root.locator("del.diff-whole")).toHaveText([
    "개인 컵을 가져오면 300원을 할인해 드려요.",
  ]);

  // ins와 del을 읽지 않는 화면 읽기 도구를 위해 숨긴 글자를 함께 둔다.
  const hidden = view.root.locator(".diff-sr");
  await expect(hidden.filter({ hasText: "추가된 줄" })).toHaveCount(6);
  await expect(hidden.filter({ hasText: "삭제된 줄" })).toHaveCount(5);
  await expect(hidden.filter({ hasText: /^추가됨/ })).toHaveCount(5);
  await expect(hidden.filter({ hasText: /^삭제됨/ })).toHaveCount(5);
  await expect(view.root.locator(".diff-sign").first()).toHaveAttribute(
    "aria-hidden",
    "true",
  );

  // 나란히 보기: 짝을 이룬 줄은 같은 행에, 짝이 없는 줄은 빈 칸과 함께 둔다.
  await expect(view.heads).toHaveText(["2차 시안", "3차 시안"]);
  const first = view.block("change-0");
  await expect(first.locator("tr")).toHaveCount(4);
  await expect(first.locator('th[scope="row"]')).toHaveCount(7);
  await expect(first.locator("tr").last().locator("[data-empty]")).toHaveCount(
    2,
  );
  await expect(view.block("change-1").locator("tr")).toHaveCount(2);
  await expect(view.block("change-2").locator("tr")).toHaveCount(1);
  await expect(page.getByText("예제라서 실제 시안 파일을")).toBeVisible();
});

test("나란히와 한 줄 보기를 누르거나 방향키로 바꾼다", async ({ page }) => {
  await page.goto("/demos/diff-viewer");
  const view = viewer(page);

  await expect(view.split).toHaveAttribute("aria-checked", "true");
  await expect(view.root).toHaveAttribute("data-mode", "split");

  await view.unified.click();
  await expect(view.unified).toHaveAttribute("aria-checked", "true");
  await expect(view.split).toHaveAttribute("tabindex", "-1");
  await expect(view.root).toHaveAttribute("data-mode", "unified");
  await expect(view.heads).toHaveText(["2차 시안", "3차 시안", "내용"]);
  // 한 줄 보기에서는 삭제한 줄 다음에 추가한 줄을 차례로 둔다.
  const first = view.block("change-0");
  await expect(first.locator("tr")).toHaveCount(7);
  await expect(first.locator('th[scope="row"]')).toHaveCount(7);
  await expect(first.locator('.diff-code[data-kind="del"]')).toHaveCount(3);
  await expect(first.locator('.diff-code[data-kind="add"]')).toHaveCount(4);
  await expect(view.block("change-1").locator("tr")).toHaveCount(3);
  await expect(view.summary).toHaveText("추가 6줄, 삭제 5줄");

  await expect(view.unified).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(view.split).toBeFocused();
  await expect(view.split).toHaveAttribute("aria-checked", "true");
  await expect(view.root).toHaveAttribute("data-mode", "split");
  await page.keyboard.press("End");
  await expect(view.unified).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Home");
  await expect(view.split).toHaveAttribute("aria-checked", "true");
});

test("변경 없는 구간을 펼치면 접힌 줄이 보이고 그 묶음으로 포커스가 간다", async ({
  page,
}) => {
  await page.goto("/demos/diff-viewer");
  const view = viewer(page);
  const tea = page.getByRole("cell", { name: "차와 음료", exact: true });

  // 바뀐 줄 앞뒤 2줄은 남긴다.
  await expect(
    page.getByRole("cell", { name: "아인슈페너 6,000원", exact: true }),
  ).toHaveCount(2);
  await expect(tea).toHaveCount(0);
  await expect(view.fold).toHaveCount(1);

  await view.fold.click();
  await expect(view.fold).toHaveCount(0);
  const opened = view.block("fold-8");
  await expect(opened).toBeFocused();
  await expect(opened.locator("tr")).toHaveCount(12);
  await expect(tea).toHaveCount(2);
  await expect(
    page.getByRole("cell", { name: "오늘의 쿠키 2,500원", exact: true }),
  ).toHaveCount(2);

  // 보기를 바꿔도 펼친 상태를 유지한다.
  await view.unified.click();
  await expect(view.fold).toHaveCount(0);
  await expect(tea).toHaveCount(1);
  await expect(view.table.locator("tbody tr")).toHaveCount(30);
});

test("이전 변경과 다음 변경으로 바뀐 묶음 사이를 옮기고 포커스를 준다", async ({
  page,
}) => {
  await page.goto("/demos/diff-viewer");
  const view = viewer(page);

  await expect(view.prev).toBeDisabled();
  await expect(view.next).toBeEnabled();

  await view.next.click();
  await expect(view.block("change-0")).toBeFocused();
  await expect(view.block("change-0")).toHaveAttribute("data-current", "true");
  await expect(view.position).toHaveText("3곳 중 1번째");
  await expect(view.prev).toBeDisabled();

  await view.next.click();
  await expect(view.block("change-1")).toBeFocused();
  await expect(view.block("change-1")).toHaveAttribute("data-current", "true");
  await expect(view.block("change-0")).not.toHaveAttribute("data-current");
  await expect(view.position).toHaveText("3곳 중 2번째");

  await view.next.click();
  await expect(view.block("change-2")).toBeFocused();
  await expect(view.position).toHaveText("3곳 중 3번째");
  await expect(view.next).toBeDisabled();

  await view.prev.click();
  await expect(view.block("change-1")).toBeFocused();
  await expect(view.position).toHaveText("3곳 중 2번째");
  await expect(view.position).toHaveAttribute("aria-live", "polite");

  // 키보드로 눌러도 같은 묶음으로 옮겨 간다.
  await view.prev.focus();
  await page.keyboard.press("Enter");
  await expect(view.block("change-0")).toBeFocused();
  await expect(view.position).toHaveText("3곳 중 1번째");
});

test("640px보다 좁으면 한 줄 보기로만 보여 주고 넓어지면 고른 보기로 돌아간다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto("/demos/diff-viewer");
  const view = viewer(page);

  await expect(view.root).toHaveAttribute("data-mode", "unified");
  await expect(view.modes).toHaveCount(0);
  await expect(page.getByText("좁은 화면에서는 한 줄로 보여요")).toBeVisible();
  await expect(view.heads).toHaveCount(3);
  await expect(view.summary).toHaveText("추가 6줄, 삭제 5줄");

  await page.setViewportSize({ width: 320, height: 720 });
  await expect(view.root).toHaveAttribute("data-mode", "unified");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  for (const button of [view.next, view.fold]) {
    const box = await button.boundingBox();
    expect(box).toBeTruthy();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  await view.next.click();
  await expect(view.block("change-0")).toBeFocused();
  await expect(view.block("change-0").locator("tr")).toHaveCount(7);

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(view.root).toHaveAttribute("data-mode", "split");
  await expect(view.split).toHaveAttribute("aria-checked", "true");
  await expect(view.heads).toHaveCount(2);
});
