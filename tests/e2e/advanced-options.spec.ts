import { expect, test, type Page } from "@playwright/test";

function controls(page: Page) {
  return {
    toggle: page.getByRole("button", { name: "고급 설정", exact: true }),
    reset: page.getByRole("button", {
      name: "고급 설정 기본값으로 되돌리기",
      exact: true,
    }),
    badge: page.locator(".adv-badge"),
    summary: page.locator(".adv-summary"),
    notice: page.locator('.adv > [role="status"]'),
    status: page.locator(".adv-status"),
    total: page.locator(".adv-total strong"),
    thickness: page.getByLabel("용지 두께", { exact: true }),
    bleed: page.getByLabel("재단 여백", { exact: true }),
    rounded: page.getByRole("checkbox", { name: /^모서리 둥글게/ }),
    submit: page.getByRole("button", { name: "주문 내용 확인", exact: true }),
  };
}

const defaultsText =
  "모두 기본값이에요. 250g, 코팅 없음, 재단 여백 2mm, 직각 모서리";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/advanced-options");
});

test("펼쳐서 바꾸면 접힌 줄에 바뀐 수와 요약이 남고 예상 가격이 바뀐다", async ({
  page,
}) => {
  const { toggle, reset, badge, summary, total, thickness, bleed } =
    controls(page);

  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleDescription(defaultsText);
  await expect(thickness).toBeHidden();
  await expect(badge).toHaveCount(0);
  await expect(reset).toBeDisabled();
  await expect(total).toHaveText("12,000원");

  // 펼침 버튼이 가리키는 영역이 열린다.
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const panelId = await toggle.getAttribute("aria-controls");
  await expect(page.locator(`[id="${panelId}"]`)).toBeVisible();

  await thickness.selectOption("300");
  await expect(total).toHaveText("14,000원");
  await expect(badge).toHaveText("기본값에서 1개 바꿈");
  await expect(reset).toBeEnabled();

  // 재단 여백은 가격에 영향이 없다.
  await bleed.fill("3");
  await expect(total).toHaveText("14,000원");
  await expect(badge).toHaveText("기본값에서 2개 바꿈");
  await expect(summary).toHaveText("용지 두께 300g, 재단 여백 3mm");
  await expect(toggle).toHaveAccessibleDescription(
    "기본값에서 2개 바꿈 용지 두께 300g, 재단 여백 3mm",
  );

  await page.getByRole("radio", { name: "무광", exact: true }).check();
  await expect(total).toHaveText("17,000원");
  await expect(summary).toHaveText("용지 두께 300g, 무광 코팅, 재단 여백 3mm");
  await expect(page.locator(".adv-lines")).toContainText("무광 코팅3,000원");

  // 접어도 바뀐 수와 요약은 그대로 보인다.
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(thickness).toBeHidden();
  await expect(badge).toHaveText("기본값에서 3개 바꿈");
  await expect(summary).toBeVisible();
  await expect(total).toHaveText("17,000원");

  // 기본 설정을 바꿔도 가격표대로 계산한다.
  await page.getByLabel("수량", { exact: true }).selectOption("500");
  await page.getByRole("radio", { name: /^크라프트/ }).check();
  // 기본 21,000 + 크라프트 5,000 + 300g 5,000 + 무광 7,500
  await expect(total).toHaveText("38,500원");
  await expect(badge).toHaveText("기본값에서 3개 바꿈");
});

test("기본값으로는 고급 설정만 되돌리고 되돌린 개수를 알린다", async ({
  page,
}) => {
  const { toggle, reset, badge, summary, notice, total, thickness, rounded } =
    controls(page);

  await page.getByLabel("수량", { exact: true }).selectOption("500");
  await expect(total).toHaveText("21,000원");
  await toggle.click();
  await thickness.selectOption("350");
  await page.getByRole("radio", { name: "유광", exact: true }).check();
  await rounded.check();
  // 기본 21,000 + 350g 10,000 + 유광 7,500 + 모서리 3,000
  await expect(total).toHaveText("41,500원");
  await expect(badge).toHaveText("기본값에서 3개 바꿈");

  await reset.click();
  await expect(notice).toHaveText("3개를 기본값으로 되돌렸어요.");
  // 누른 버튼이 비활성이 되므로 포커스는 펼침 버튼으로 간다.
  await expect(toggle).toBeFocused();
  await expect(reset).toBeDisabled();
  await expect(badge).toHaveCount(0);
  await expect(summary).toHaveText(defaultsText);
  await expect(thickness).toHaveValue("250");
  await expect(
    page.getByRole("radio", { name: "없음", exact: true }),
  ).toBeChecked();
  await expect(rounded).not.toBeChecked();
  // 수량은 기본 설정이라 그대로 남는다.
  await expect(page.getByLabel("수량", { exact: true })).toHaveValue("500");
  await expect(total).toHaveText("21,000원");

  // 다시 바꾸면 알림을 비우고, 다음 되돌리기에서 새로 알린다.
  await rounded.check();
  await expect(notice).toBeEmpty();
  await expect(badge).toHaveText("기본값에서 1개 바꿈");
  await reset.click();
  await expect(notice).toHaveText("1개를 기본값으로 되돌렸어요.");
});

test("접힌 고급 설정에 오류가 있으면 제출할 때 펼치고 그 칸으로 포커스를 옮긴다", async ({
  page,
}) => {
  const { toggle, summary, status, bleed, submit } = controls(page);

  await toggle.click();
  await bleed.fill("8");
  await expect(bleed).not.toHaveAttribute("aria-invalid", "true");
  await expect(bleed).toHaveAccessibleDescription("1mm부터 5mm까지, 보통 2mm");

  // 칸을 떠나며 오류가 보이고, 접은 줄에도 고칠 곳이 표시된다.
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(bleed).toBeHidden();
  await expect(summary).toHaveText("재단 여백 확인 필요");
  await expect(page.locator(".adv-flag")).toHaveText("고칠 곳");
  await expect(toggle).toHaveAccessibleDescription(
    "기본값에서 1개 바꿈, 고칠 곳 있음 재단 여백 확인 필요",
  );

  await submit.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(bleed).toBeFocused();
  await expect(bleed).toHaveAttribute("aria-invalid", "true");
  await expect(bleed).toHaveAccessibleDescription(
    "1mm부터 5mm까지 적어 주세요.",
  );
  await expect(status).toHaveText("고급 설정에 고칠 곳이 있어 펼쳤어요.");

  // 펼친 채로 다시 제출하면 펼쳤다는 말 대신 고칠 칸을 알린다.
  await bleed.fill("");
  await expect(bleed).toHaveAccessibleDescription("재단 여백을 적어 주세요.");
  await submit.click();
  await expect(bleed).toBeFocused();
  await expect(status).toHaveText("고급 설정의 재단 여백을 고쳐 주세요.");

  await bleed.fill("3");
  await expect(bleed).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.locator(".adv-flag")).toHaveCount(0);
  await submit.click();
  await expect(status).toHaveText(
    "주문 내용을 확인했어요. 명함 200장, 스노우 종이, 재단 여백 3mm, 예상 12,000원.",
  );
  await expect(page.getByText("예제라서 실제로 주문하거나")).toBeVisible();
});

test("키보드로 펼치고 접으며 좁은 화면에서도 가로로 넘치지 않는다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/demos/advanced-options");
  const { toggle, reset, badge, thickness } = controls(page);

  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toBeFocused();
  await thickness.selectOption("300");
  // 좁으면 배지 문구를 줄여도 설명에는 전체 문장이 남는다.
  await expect(badge.locator(".adv-badge-long")).toBeHidden();
  await expect(toggle).toHaveAccessibleDescription(
    "기본값에서 1개 바꿈 용지 두께 300g",
  );

  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  for (const target of [toggle, reset]) {
    const box = await target.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
