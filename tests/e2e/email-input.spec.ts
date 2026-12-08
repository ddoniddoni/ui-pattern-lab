import { expect, test } from "@playwright/test";

test("@를 입력하면 도메인 목록이 열리고 글자를 더 치면 맞는 도메인만 남는다", async ({
  page,
}) => {
  await page.goto("/demos/email-input");
  const input = page.getByRole("combobox", { name: "이메일 주소" });
  const list = page.getByRole("listbox", { name: "이메일 주소 도메인 제안" });
  const message = page.locator(".email-message");
  await expect(input).toHaveAttribute("type", "email");
  await expect(input).toHaveAttribute("inputmode", "email");
  await expect(input).toHaveAttribute("autocomplete", "email");

  await input.pressSequentially("lake");
  await expect(list).toBeHidden();
  await expect(input).toHaveAttribute("aria-expanded", "false");

  await input.pressSequentially("@");
  await expect(list).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(list.getByRole("option")).toHaveCount(7);
  await expect(message).toHaveText(
    "도메인 제안 7개. 방향키로 고르고 Enter나 Tab으로 넣어요.",
  );

  await input.pressSequentially("n");
  await expect(list.getByRole("option")).toHaveText([
    "lake@naver.com",
    "lake@nate.com",
  ]);
  await expect(message).toHaveText(
    "도메인 제안 2개. 방향키로 고르고 Enter나 Tab으로 넣어요.",
  );

  await list.getByRole("option", { name: "lake@nate.com" }).click();
  await expect(input).toHaveValue("lake@nate.com");
  await expect(input).toBeFocused();
  await expect(list).toBeHidden();
});

test("방향키로 고른 도메인을 Enter나 Tab으로 넣고 Escape는 목록만 닫는다", async ({
  page,
}) => {
  await page.goto("/demos/email-input");
  const input = page.getByRole("combobox", { name: "이메일 주소" });
  const list = page.getByRole("listbox", { name: "이메일 주소 도메인 제안" });

  await input.pressSequentially("lake@");
  await input.press("ArrowDown");
  await input.press("ArrowDown");
  const gmail = list.getByRole("option", { name: "lake@gmail.com" });
  await expect(gmail).toHaveAttribute("aria-selected", "true");
  await expect(input).toHaveAttribute(
    "aria-activedescendant",
    (await gmail.getAttribute("id")) ?? "",
  );
  await input.press("Enter");
  await expect(input).toHaveValue("lake@gmail.com");
  await expect(input).toBeFocused();
  await expect(list).toBeHidden();
  await expect(page.locator(".email-done")).toHaveCount(0);

  await input.fill("");
  await input.pressSequentially("lake@");
  await input.press("Escape");
  await expect(list).toBeHidden();
  await expect(input).toHaveValue("lake@");
  await expect(input).toBeFocused();

  await input.press("ArrowDown");
  await expect(list).toBeVisible();
  await expect(
    list.getByRole("option", { name: "lake@naver.com" }),
  ).toHaveAttribute("aria-selected", "true");

  await input.pressSequentially("k");
  await input.press("ArrowDown");
  await input.press("Tab");
  await expect(input).toHaveValue("lake@kakao.com");
  await expect(input).not.toBeFocused();
});

test("한두 글자 틀린 도메인은 입력란을 떠날 때 바꾸기를 제안한다", async ({
  page,
}) => {
  await page.goto("/demos/email-input");
  const input = page.getByRole("combobox", { name: "이메일 주소" });
  const message = page.locator(".email-message");

  await input.fill("lake@gmial.com");
  await expect(message).not.toContainText("입력하시려던");
  await input.press("Tab");
  await expect(message).toContainText("gmail.com을 입력하시려던 건가요?");

  await page.getByRole("button", { name: "gmail.com으로 바꾸기" }).click();
  await expect(input).toHaveValue("lake@gmail.com");
  await expect(input).toBeFocused();
  await expect(message).toHaveText("gmail.com으로 바꿨어요.");

  // 오타를 그대로 두고 제출하면 한 번 알려 주고, 다시 제출하면 그대로 받는다.
  await input.fill("lake@navr.com");
  await page.getByRole("button", { name: "확인 메일 받기" }).click();
  await expect(message).toContainText("naver.com을 입력하시려던 건가요?");
  await expect(input).toBeFocused();
  await page.getByRole("button", { name: "확인 메일 받기" }).click();
  await expect(page.locator(".email-done")).toContainText("lake@navr.com");
});

test("목록에 없는 도메인도 받고 전각 ＠와 앞뒤 공백을 정리한다", async ({
  page,
}) => {
  await page.goto("/demos/email-input");
  const input = page.getByRole("combobox", { name: "이메일 주소" });
  const submit = page.getByRole("button", { name: "확인 메일 받기" });
  const message = page.locator(".email-message");

  await submit.click();
  await expect(message).toHaveText("이메일 주소를 입력해 주세요.");
  await expect(input).toBeFocused();

  await input.fill("lake＠naver.com");
  await expect(input).toHaveValue("lake@naver.com");
  await input.fill("  lake@mistlake.kr  ");
  await expect(input).toHaveValue("lake@mistlake.kr");

  await submit.click();
  const done = page.locator(".email-done");
  await expect(done).toContainText(
    "lake@mistlake.kr 주소로 예약 확인 메일을 보낼게요.",
  );
  await expect(done).toContainText("예제라서 실제로 보내지 않아요.");
  await expect(done).toBeFocused();

  await page.getByRole("button", { name: "다른 주소 입력" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
});
