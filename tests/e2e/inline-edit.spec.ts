import { expect, test, type Page } from "@playwright/test";

function row(page: Page, id: string) {
  return page.locator(".inline-edit-orders li", { hasText: `주문 ${id}` });
}

function editButton(page: Page, name: string) {
  return page.getByRole("button", {
    name: `주문 이름 바꾸기, 현재 ${name}`,
    exact: true,
  });
}

function nameInput(page: Page) {
  return page.getByLabel("주문 이름", { exact: true });
}

const requests = (page: Page) => page.locator(".inline-edit-note b");

test("Enter로 저장하면 저장 중 입력을 잠그고 끝나면 편집 버튼으로 포커스를 돌려준다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/inline-edit");
  const message = row(page, "2412-031").locator(".inline-edit-message");

  await editButton(page, "시안 3차 포스터").click();
  const input = nameInput(page);
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("시안 3차 포스터");
  // 전체가 선택되어 있으므로 바로 입력하면 이름이 통째로 바뀐다.
  await page.keyboard.type("시안 4차 포스터");
  await expect(input).toHaveValue("시안 4차 포스터");

  await input.press("Enter");
  await expect(input).toHaveAttribute("readonly", "");
  await expect(message).toHaveText("저장하고 있어요.");
  await expect(requests(page)).toHaveText("1");

  await page.clock.runFor(600);
  await expect(editButton(page, "시안 4차 포스터")).toBeFocused();
  await expect(message).toHaveText("저장했어요.");
  await expect(input).toHaveCount(0);
});

test("Escape와 취소 버튼은 저장하지 않고 원래 이름으로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/inline-edit");
  const original = editButton(page, "연말 감사 엽서");

  await original.click();
  await nameInput(page).fill("연말 엽서 수정");
  await nameInput(page).press("Escape");
  await expect(original).toBeFocused();
  await expect(nameInput(page)).toHaveCount(0);

  await original.press("Enter");
  await expect(nameInput(page)).toBeFocused();
  await nameInput(page).fill("다른 이름");
  await page
    .getByRole("button", { name: "주문 이름 바꾸기 취소", exact: true })
    .click();
  await expect(original).toBeFocused();
  await expect(requests(page)).toHaveText("0");
});

test("입력란을 떠나면 저장하고 다른 곳으로 옮긴 포커스는 그대로 둔다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/inline-edit");

  await editButton(page, "시안 3차 포스터").click();
  await nameInput(page).fill("시안 최종 포스터");
  // 다른 주문의 이름 바꾸기를 누르면 앞의 주문은 떠난 것이므로 저장된다.
  await editButton(page, "카페 메뉴판 겨울 개편").click();
  const second = row(page, "2412-027").getByLabel("주문 이름", {
    exact: true,
  });
  await expect(second).toBeFocused();
  await expect(
    row(page, "2412-031").locator(".inline-edit-message"),
  ).toHaveText("저장하고 있어요.");

  await page.clock.runFor(600);
  await expect(editButton(page, "시안 최종 포스터")).toBeVisible();
  await expect(second).toBeFocused();
  await expect(requests(page)).toHaveText("1");

  // 빈 곳을 누르면 포커스가 갈 곳이 없으므로 편집 버튼으로 돌려준다.
  await second.fill("카페 메뉴판 봄 개편");
  await page.getByRole("heading", { name: "주문 목록" }).click();
  await page.clock.runFor(600);
  await expect(editButton(page, "카페 메뉴판 봄 개편")).toBeFocused();
  await expect(requests(page)).toHaveText("2");
});

test("바뀐 게 없으면 저장 요청을 보내지 않는다", async ({ page }) => {
  await page.goto("/demos/inline-edit");
  const button = editButton(page, "동아리 소책자 겨울호");

  await button.click();
  await nameInput(page).press("Enter");
  await expect(button).toBeFocused();

  // 앞뒤 공백만 더한 것도 바뀐 것으로 보지 않는다.
  await button.click();
  await nameInput(page).fill("  동아리 소책자 겨울호 ");
  await nameInput(page).press("Enter");
  await expect(button).toBeFocused();
  await expect(requests(page)).toHaveText("0");
  await expect(
    row(page, "2412-008").locator(".inline-edit-message"),
  ).toHaveText("");
});

test("빈 이름과 40자를 넘는 이름은 막고 실패하면 입력을 유지해 다시 저장한다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/inline-edit");
  const message = row(page, "2412-031").locator(".inline-edit-message");

  await editButton(page, "시안 3차 포스터").click();
  const input = nameInput(page);
  await input.fill("   ");
  await input.press("Enter");
  await expect(message).toHaveText("주문 이름을 입력해 주세요.");
  await expect(input).toHaveAttribute("aria-invalid", "true");

  await input.fill("가".repeat(41));
  await expect(message).toHaveText("40자까지 쓸 수 있어요. 지금 41자예요.");
  await input.press("Enter");
  await expect(requests(page)).toHaveText("0");

  await input.fill("실패하는 포스터");
  await input.press("Enter");
  await page.clock.runFor(600);
  await expect(message).toHaveText("저장하지 못했어요. 다시 시도해 주세요.");
  await expect(input).toHaveValue("실패하는 포스터");
  await expect(input).toBeFocused();
  await expect(input).not.toHaveAttribute("readonly", "");

  await input.fill("시안 4차 포스터");
  await expect(message).toHaveText("Enter로 저장하고 Esc로 취소해요.");
  await page
    .getByRole("button", { name: "주문 이름 저장", exact: true })
    .click();
  await page.clock.runFor(600);
  await expect(editButton(page, "시안 4차 포스터")).toBeFocused();
  await expect(requests(page)).toHaveText("2");
});
