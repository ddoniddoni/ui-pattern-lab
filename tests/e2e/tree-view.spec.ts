import { expect, test, type Page } from "@playwright/test";

function item(page: Page, name: string) {
  return page.getByRole("treeitem", { name, exact: true });
}

// 한글 글자는 기본 키보드 배열에 없어 포커스된 항목에 키 입력을 직접 보낸다.
async function typeChar(page: Page, key: string) {
  await page.evaluate((value) => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: value,
        bubbles: true,
        cancelable: true,
      }),
    );
  }, key);
}

test("방향키와 Enter로 펼치고 접으며 보이는 항목 사이를 오간다", async ({
  page,
}) => {
  await page.goto("/demos/tree-view");
  const tree = page.getByRole("tree", { name: "작업 폴더" });
  await expect(tree).toHaveAttribute("aria-multiselectable", "true");
  await expect(tree.locator('[role="treeitem"][tabindex="0"]')).toHaveCount(1);

  const cafe = item(page, "한빛 카페 리뉴얼");
  await expect(cafe).toHaveAttribute("tabindex", "0");
  await expect(cafe).toHaveAttribute("aria-expanded", "true");
  await expect(cafe).toHaveAttribute("aria-level", "1");
  await expect(cafe).toHaveAttribute("aria-setsize", "3");
  await cafe.focus();

  await page.keyboard.press("ArrowDown");
  const menu = item(page, "메뉴판");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-level", "2");
  await expect(menu).toHaveAttribute("aria-posinset", "1");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toHaveAttribute("tabindex", "0");
  await expect(cafe).toHaveAttribute("tabindex", "-1");

  await page.keyboard.press("ArrowRight");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(menu).toBeFocused();
  await page.keyboard.press("ArrowRight");
  const front = item(page, "메뉴판_앞면.pdf");
  await expect(front).toBeFocused();
  await expect(front).toHaveAttribute("aria-level", "3");

  await page.keyboard.press("ArrowLeft");
  await expect(menu).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(front).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");

  await page.keyboard.press("End");
  await expect(item(page, "작업 지시서.pdf")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(item(page, "봄 북페어")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(cafe).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(cafe).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toHaveCount(0);
  await expect(tree.locator('[role="treeitem"][tabindex="0"]')).toHaveCount(1);
});

test("글자를 치면 그 글자나 초성으로 시작하는 다음 항목으로 이동한다", async ({
  page,
}) => {
  await page.goto("/demos/tree-view");
  await item(page, "한빛 카페 리뉴얼").focus();

  await typeChar(page, "ㅁ");
  await expect(item(page, "메뉴판")).toBeFocused();
  await typeChar(page, "ㅁ");
  await expect(item(page, "매장 포스터")).toBeFocused();
  await typeChar(page, "ㅁ");
  await expect(item(page, "메뉴판")).toBeFocused();

  await typeChar(page, "봄");
  await expect(item(page, "봄 북페어")).toBeFocused();
  await typeChar(page, "ㅎ");
  await expect(item(page, "한빛 카페 리뉴얼")).toBeFocused();
});

test("폴더를 고르면 하위 파일을 모두 고르고 일부만 고르면 일부 선택으로 보인다", async ({
  page,
}) => {
  await page.goto("/demos/tree-view");
  const cafe = item(page, "한빛 카페 리뉴얼");
  const menu = item(page, "메뉴판");
  const total = page.locator(".tree-total");
  const status = page.locator(".tree-status");
  await expect(status).toHaveAttribute("aria-live", "polite");
  await expect(item(page, "쿠폰 도장 카드.ai")).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(cafe).toHaveAttribute("aria-checked", "mixed");
  await expect(total).toContainText("1개");
  await expect(total).toContainText("860KB");

  await menu.focus();
  await page.keyboard.press("Space");
  await expect(menu).toHaveAttribute("aria-checked", "true");
  await expect(cafe).toHaveAttribute("aria-checked", "mixed");
  await expect(total).toContainText("3개");
  await expect(status).toHaveText("파일 3개, 6.9MB를 골랐어요.");

  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  const front = item(page, "메뉴판_앞면.pdf");
  await expect(front).toBeFocused();
  await expect(front).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Space");
  await expect(front).toHaveAttribute("aria-checked", "false");
  await expect(menu).toHaveAttribute("aria-checked", "mixed");
  await expect(status).toHaveText("파일 2개, 3.7MB를 골랐어요.");

  await cafe.focus();
  await page.keyboard.press("Space");
  await expect(cafe).toHaveAttribute("aria-checked", "true");
  await expect(menu).toHaveAttribute("aria-checked", "true");
  await expect(item(page, "매장 포스터")).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(total).toContainText("6개");
  await expect(status).toHaveText("파일 6개, 49.7MB를 골랐어요.");

  await page.keyboard.press("Space");
  await expect(cafe).toHaveAttribute("aria-checked", "false");
  await expect(total).toContainText("0개");
  await expect(total).toContainText("0KB");
  await expect(status).toHaveText("출력할 파일을 골라 주세요.");
});

test("마우스로 펼치고 고른 뒤 출력을 요청해도 실제로 출력하지 않는다", async ({
  page,
}) => {
  await page.goto("/demos/tree-view");
  const fair = item(page, "봄 북페어");
  const status = page.locator(".tree-status");

  await fair.locator(".tree-row").first().click();
  await expect(fair).toHaveAttribute("aria-expanded", "true");
  await expect(fair).toBeFocused();

  const badge = item(page, "명찰");
  await badge.locator(".tree-check").first().click();
  await expect(badge).toHaveAttribute("aria-checked", "true");
  await expect(badge).toHaveAttribute("aria-expanded", "false");
  await expect(fair).toHaveAttribute("aria-checked", "mixed");
  await expect(status).toHaveText("파일 3개, 2.2MB를 골랐어요.");

  await item(page, "작업 지시서.pdf").click();
  await expect(status).toHaveText("파일 4개, 2.3MB를 골랐어요.");

  await page.getByRole("button", { name: "출력 요청" }).click();
  await expect(status).toHaveText("파일 4개를 출력 대기에 올렸어요.");
  await expect(
    page.getByText("예제라서 실제로 출력하거나 파일을 올리지 않아요."),
  ).toBeVisible();
});
