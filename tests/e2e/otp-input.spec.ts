import { expect, test, type Locator } from "@playwright/test";

async function paste(input: Locator, text: string) {
  await input.evaluate((element, value) => {
    const data = new DataTransfer();
    data.setData("text/plain", value);
    element.dispatchEvent(
      new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      }),
    );
  }, text);
}

test("하이픈이 섞인 인증번호를 붙여넣으면 숫자만 남기고 바로 확인한다", async ({
  page,
}) => {
  await page.goto("/demos/otp-input");
  const input = page.getByLabel("인증번호 6자리", { exact: true });
  await expect(input).toHaveAttribute("autocomplete", "one-time-code");
  await expect(input).toHaveAttribute("inputmode", "numeric");

  await input.pressSequentially("4a8 2");
  await expect(input).toHaveValue("482");
  await expect(page.locator(".otp-cells span[data-filled]")).toHaveCount(3);

  await paste(input, "482-915");
  const done = page.locator(".otp-done");
  await expect(done).toContainText("휴대폰 인증을 마쳤어요.");
  await expect(done).toBeFocused();

  await page.getByRole("button", { name: "처음부터 다시" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
});

test("틀릴 때마다 남은 기회를 알리고 5번 틀리면 다시 받아야 한다", async ({
  page,
}) => {
  await page.goto("/demos/otp-input");
  const input = page.getByLabel("인증번호 6자리", { exact: true });
  const message = page.locator(".otp-message");

  await page.getByRole("button", { name: "인증하기" }).click();
  await expect(message).toHaveText("인증번호 6자리를 모두 입력해 주세요.");
  await expect(input).toBeFocused();

  for (const left of [4, 3, 2, 1]) {
    await input.fill("000000");
    await expect(message).toHaveText(`인증번호가 달라요. 남은 기회 ${left}번`);
    await expect(input).toHaveValue("");
  }
  await input.fill("000000");
  await expect(message).toHaveText(
    "입력 횟수를 넘었어요. 인증번호를 다시 받아 주세요.",
  );
  await expect(input).toHaveAttribute("readonly", "");
  await expect(page.getByRole("button", { name: "인증하기" })).toBeDisabled();

  await page.getByRole("button", { name: "인증번호 다시 받기" }).click();
  await expect(page.locator(".otp-sms strong")).toHaveText("730264");
  await expect(message).toHaveText(
    "새 인증번호를 보냈어요. 예제 문자를 확인해 주세요.",
  );
  await expect(input).toBeFocused();
  await input.fill("730264");
  await expect(page.locator(".otp-done")).toBeVisible();
});

test("다시 받기는 30초 뒤에 열리고 3분이 지나면 번호가 만료된다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/otp-input");
  const input = page.getByLabel("인증번호 6자리", { exact: true });
  const timer = page.locator(".otp-timer time");
  await expect(timer).toHaveText("3:00");
  await expect(
    page.getByRole("button", { name: "30초 뒤 다시 받기" }),
  ).toBeDisabled();

  await page.clock.runFor(30_000);
  await expect(timer).toHaveText("2:30");
  await expect(
    page.getByRole("button", { name: "인증번호 다시 받기" }),
  ).toBeEnabled();

  await page.clock.runFor(150_000);
  await expect(timer).toHaveText("0:00");
  await expect(page.locator(".otp-message")).toHaveText(
    "시간이 지났어요. 인증번호를 다시 받아 주세요.",
  );
  await expect(input).toHaveAttribute("readonly", "");
});
