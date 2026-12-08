import { expect, test } from "@playwright/test";

test("아이디 조건과 중복 여부를 알려 주고 사용할 수 있으면 가입을 이어간다", async ({
  page,
}) => {
  await page.goto("/demos/username-field");
  const input = page.getByLabel("아이디", { exact: true });
  const message = page.locator(".username-message");
  const next = page.getByRole("button", { name: "다음" });

  await input.fill("Ab");
  await expect(message).toHaveText("4~16자로 입력해 주세요");
  await input.fill("Abcd");
  await expect(message).toHaveText("영문 소문자로 시작해 주세요");
  await input.fill("ab-cd");
  await expect(message).toHaveText("영문 소문자, 숫자, 밑줄(_)만 써 주세요");

  await input.fill("admin");
  await expect(message).toHaveText("이미 사용 중인 아이디예요");
  await next.click();
  await expect(message).toHaveText(
    "이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.",
  );
  await expect(input).toBeFocused();

  await input.fill("lake_walker");
  await expect(message).toHaveText("사용할 수 있는 아이디예요");
  await next.click();
  const done = page.locator(".id-done");
  await expect(done).toContainText(
    "lake_walker 아이디로 가입을 이어갈 수 있어요.",
  );
  await expect(done).toBeFocused();

  await page.getByRole("button", { name: "다른 아이디 입력" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
});

test("아이디에 한글이 들어가면 한/영 전환을 안내한다", async ({ page }) => {
  await page.goto("/demos/username-field");
  const input = page.getByLabel("아이디", { exact: true });
  await expect(input).toHaveAttribute("autocomplete", "username");
  await input.fill("산장");
  await expect(page.locator(".username-message")).toHaveText(
    "한글이 입력되고 있어요. 한/영 키를 눌러 영문으로 바꿔 주세요.",
  );
});

test("비밀번호를 보고 숨기며 조건과 일치 여부를 확인한 뒤 설정한다", async ({
  page,
}) => {
  await page.goto("/demos/password-field");
  const password = page.getByLabel("새 비밀번호", { exact: true });
  const confirm = page.getByLabel("새 비밀번호 확인", { exact: true });
  const messages = page.locator(".password-message");
  const toggle = page.getByRole("button", { name: "비밀번호 표시" }).first();
  const submit = page.getByRole("button", { name: "비밀번호 설정" });

  await expect(password).toHaveAttribute("type", "password");
  await expect(password).toHaveAttribute("autocomplete", "new-password");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(password).toHaveAttribute("type", "text");
  await toggle.click();
  await expect(password).toHaveAttribute("type", "password");

  await submit.click();
  await expect(password).toBeFocused();
  await expect(messages.first()).toHaveText("비밀번호를 입력해 주세요.");

  await password.fill("비밀");
  await expect(messages.first()).toHaveText(
    "한글이 입력됐어요. 한/영 키를 확인해 주세요.",
  );
  await password.fill("a");
  await expect(messages.first()).toHaveText("8~64자로 입력해 주세요");
  await password.fill("mistlake");
  await expect(messages.first()).toHaveText("숫자를 넣어 주세요");
  await password.fill("lake_walker1");
  await expect(messages.first()).toHaveText("아이디가 들어가지 않게 해 주세요");
  await password.fill("mistlake2026");
  await expect(messages.first()).toHaveText(
    "영문과 숫자를 섞어 8자 이상으로 만들어 주세요.",
  );

  await confirm.fill("mistlake2025");
  await submit.click();
  await expect(confirm).toBeFocused();
  await expect(messages.nth(1)).toHaveText("비밀번호가 서로 달라요.");
  await confirm.fill("mistlake2026");
  await expect(messages.nth(1)).toHaveText("비밀번호가 일치해요.");

  await submit.click();
  const done = page.locator(".pw-done");
  await expect(done).toContainText("비밀번호를 설정했어요.");
  await expect(done).toBeFocused();
});
