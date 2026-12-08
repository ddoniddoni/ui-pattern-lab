import { expect, test, type Page } from "@playwright/test";

function field(page: Page) {
  return {
    input: page.getByRole("combobox", { name: "메모", exact: true }),
    list: page.getByRole("listbox", { name: "메모 담당자 제안" }),
    message: page.locator(".mention-message"),
  };
}

test("낱말 처음의 @에서 목록을 열고 이어 친 글자와 초성으로 거른다", async ({
  page,
}) => {
  await page.goto("/demos/mention-input");
  const { input, list, message } = field(page);
  const options = list.getByRole("option");
  await expect(message).toHaveText(
    "@로 담당자를 불러요. 140자까지 쓸 수 있어요.",
  );

  await input.pressSequentially("시안 확인 ");
  await expect(list).toBeHidden();
  await expect(message).toHaveText("134자 남았어요.");

  await input.pressSequentially("@");
  await expect(list).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(options).toHaveCount(6);
  await expect(message).toHaveText(
    "담당자 6명. 방향키로 고르고 Enter나 Tab으로 넣어요.",
  );

  await input.pressSequentially("ㄱ");
  await expect(options).toHaveCount(3);
  await expect(options.nth(0)).toHaveAccessibleName("김민서, 디자인 검수");
  await expect(options.nth(1)).toHaveAccessibleName("강하늘, 인쇄 기장");
  await expect(options.nth(2)).toHaveAccessibleName("김도윤, 출고 담당");
  await expect(message).toHaveText(
    "담당자 3명. 방향키로 고르고 Enter나 Tab으로 넣어요.",
  );

  await input.pressSequentially("ㄷ");
  await expect(options).toHaveCount(1);
  await expect(options.first()).toHaveAccessibleName("김도윤, 출고 담당");

  await input.pressSequentially("ㅋ");
  await expect(list).toBeHidden();
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await expect(message).toHaveText(
    "맞는 담당자가 없어요. 이름이나 초성을 확인해 주세요.",
  );

  // 맡은 일의 초성으로도 찾는다.
  await input.press("Backspace");
  await input.press("Backspace");
  await input.press("Backspace");
  await input.pressSequentially("ㅊ");
  await expect(options).toHaveCount(1);
  await expect(options.first()).toHaveAccessibleName("김도윤, 출고 담당");

  await options.first().click();
  await expect(input).toHaveValue("시안 확인 @김도윤 ");
  await expect(input).toBeFocused();
  await expect(list).toBeHidden();
});

test("이메일 주소 안의 @에서는 목록을 열지 않는다", async ({ page }) => {
  await page.goto("/demos/mention-input");
  const { input, list } = field(page);

  await input.pressSequentially("파일은 print@golmok");
  await expect(input).toHaveValue("파일은 print@golmok");
  await expect(list).toBeHidden();
  await expect(input).toHaveAttribute("aria-expanded", "false");

  await input.pressSequentially(".kr 로 보냈어요 @");
  await expect(list).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded", "true");
});

test("방향키로 고른 사람을 Enter나 Tab으로 넣고 Escape는 목록만 닫는다", async ({
  page,
}) => {
  await page.goto("/demos/mention-input");
  const { input, list, message } = field(page);
  const options = list.getByRole("option");

  await input.pressSequentially("@ㄱ");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await input.press("ArrowDown");
  const haneul = list.getByRole("option", { name: "강하늘, 인쇄 기장" });
  await expect(haneul).toHaveAttribute("aria-selected", "true");
  await expect(input).toHaveAttribute(
    "aria-activedescendant",
    (await haneul.getAttribute("id")) ?? "",
  );
  await input.press("Enter");
  await expect(input).toHaveValue("@강하늘 ");
  await expect(input).toBeFocused();
  await expect(list).toBeHidden();
  await expect(message).toHaveText("강하늘님을 넣었어요. 135자 남았어요.");

  // 커서가 넣은 멘션의 공백 뒤에 있어 이어 친 글자가 그 뒤에 붙는다.
  await input.pressSequentially("오후 판 확인 ");
  await expect(input).toHaveValue("@강하늘 오후 판 확인 ");

  await input.pressSequentially("@ㅂ");
  await expect(list).toBeVisible();
  await input.press("Escape");
  await expect(list).toBeHidden();
  await expect(input).toHaveValue("@강하늘 오후 판 확인 @ㅂ");
  await expect(input).toBeFocused();

  await input.press("Backspace");
  await expect(options).toHaveCount(6);
  // 받침을 아직 넣지 않은 글자도 맞춘다. 기 → 김
  await input.pressSequentially("기");
  await expect(options).toHaveCount(2);
  await input.press("ArrowUp");
  await expect(
    list.getByRole("option", { name: "김도윤, 출고 담당" }),
  ).toHaveAttribute("aria-selected", "true");
  await input.press("Tab");
  await expect(input).toHaveValue("@강하늘 오후 판 확인 @김도윤 ");
  await expect(input).toBeFocused();
  await expect(list).toBeHidden();
});

test("넣은 멘션 위에서 Backspace를 누르면 멘션 전체를 한 번에 지운다", async ({
  page,
}) => {
  await page.goto("/demos/mention-input");
  const { input, message } = field(page);

  await input.pressSequentially("@ㄱ");
  await input.press("Enter");
  await input.pressSequentially("검수 부탁해요");
  await expect(input).toHaveValue("@김민서 검수 부탁해요");

  // 커서를 멘션 끝(김민서 바로 뒤)으로 옮긴다.
  for (let step = 0; step < 8; step++) await input.press("ArrowLeft");
  await input.press("Backspace");
  await expect(input).toHaveValue(" 검수 부탁해요");
  await expect(message).toHaveText("김민서님 멘션을 지웠어요. 132자 남았어요.");

  // 멘션이 아닌 글자는 한 글자씩 지운다.
  for (let step = 0; step < 8; step++) await input.press("ArrowRight");
  await input.press("Backspace");
  await expect(input).toHaveValue(" 검수 부탁해");
});

test("글자 수를 넘으면 경고하고 남긴 메모에는 멘션을 굵게 강조한다", async ({
  page,
}) => {
  await page.goto("/demos/mention-input");
  const { input, message } = field(page);
  const submit = page.getByRole("button", { name: "메모 남기기" });
  const memos = page.locator(".mention-memos li");
  await expect(memos).toHaveCount(2);

  await submit.click();
  await expect(message).toHaveText("메모를 입력해 주세요.");
  await expect(input).toBeFocused();

  await input.fill("가".repeat(141));
  await expect(message).toHaveText("140자를 1자 넘었어요. 조금 줄여 주세요.");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await submit.click();
  await expect(input).toBeFocused();
  await expect(memos).toHaveCount(2);

  await input.fill("");
  await input.pressSequentially("@ㄱㄷ");
  await input.press("Enter");
  await input.pressSequentially("4시 출고 전에 상자 수 확인 부탁해요");
  await submit.click();
  await expect(input).toHaveValue("");
  await expect(page.locator(".mention-status")).toHaveText(
    "메모를 남겼어요. 예제라서 김도윤님께 알림을 보내지 않아요.",
  );
  await expect(memos).toHaveCount(3);
  await expect(
    page.getByRole("heading", { name: "남긴 메모 3개" }),
  ).toBeVisible();
  const tag = memos.first().locator(".mention-tag");
  await expect(tag).toHaveText("@김도윤");
  await expect(tag).toHaveCSS("font-weight", "750");
  await expect(memos.first()).toContainText(
    "4시 출고 전에 상자 수 확인 부탁해요",
  );
});

test("좁은 화면에서도 목록이 커서 아래 화면 안에 열린다", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/demos/mention-input");
  const { input, list } = field(page);

  await input.pressSequentially("오늘 시안 확인 부탁해요 @");
  await expect(list).toBeVisible();
  const popup = await page.locator(".mention-popup").boundingBox();
  const area = await input.boundingBox();
  expect(popup).not.toBeNull();
  expect(area).not.toBeNull();
  if (!popup || !area) return;
  expect(popup.x).toBeGreaterThanOrEqual(0);
  expect(popup.x + popup.width).toBeLessThanOrEqual(320);
  expect(popup.y).toBeGreaterThan(area.y);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(320);
});
