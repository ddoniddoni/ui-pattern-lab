import { expect, test, type Locator, type Page } from "@playwright/test";

async function select(input: Locator, start: number, end = start) {
  await input.evaluate(
    (field: HTMLInputElement, range) => {
      field.setSelectionRange(range.start, range.end);
    },
    { start, end },
  );
}

async function paste(input: Locator, text: string) {
  await input.evaluate((field, content) => {
    const event = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
      clipboardData: new DataTransfer(),
    });
    // Firefox는 생성자에 넘긴 객체와 다른 DataTransfer를 사용한다.
    event.clipboardData?.setData("text/plain", content);
    field.dispatchEvent(event);
  }, text);
}

function phoneField(page: Page) {
  return page.getByLabel("휴대폰 번호", { exact: true });
}

test("숫자만 입력하면 휴대폰과 지역번호 자릿수에 맞춰 하이픈을 넣는다", async ({
  page,
}) => {
  await page.goto("/demos/phone-input");
  const input = phoneField(page);
  await expect(input).toHaveAttribute("type", "tel");
  await expect(input).toHaveAttribute("inputmode", "tel");
  await expect(input).toHaveAttribute("autocomplete", "tel-national");
  await expect(page.locator(".phone-message")).toHaveText(
    "숫자만 입력하면 돼요. 하이픈은 자동으로 들어가요.",
  );

  await input.pressSequentially("0101234");
  await expect(input).toHaveValue("010-123-4");
  await input.pressSequentially("5678");
  await expect(input).toHaveValue("010-1234-5678");
  await expect(input).toHaveJSProperty("selectionStart", 13);

  for (const [digits, formatted] of [
    ["021234567", "02-123-4567"],
    ["0212345678", "02-1234-5678"],
    ["0311234567", "031-123-4567"],
    ["010-9876-5432", "010-9876-5432"],
  ]) {
    await input.fill(digits);
    await expect(input).toHaveValue(formatted);
  }
});

test("번호 가운데를 지우거나 끼워 넣어도 커서가 고친 자리에 남는다", async ({
  page,
}) => {
  await page.goto("/demos/phone-input");
  const input = phoneField(page);
  await input.fill("01012345678");
  await select(input, 6);
  await input.press("Backspace");
  await expect(input).toHaveValue("010-134-5678");
  await expect(input).toHaveJSProperty("selectionStart", 5);

  // 10자리가 다시 11자리가 되면서 하이픈 위치가 옮겨 간다.
  await input.press("9");
  await expect(input).toHaveValue("010-1934-5678");
  await expect(input).toHaveJSProperty("selectionStart", 6);
});

test("하이픈 바로 옆의 Backspace와 Delete는 각각 앞뒤 숫자를 지운다", async ({
  page,
}) => {
  await page.goto("/demos/phone-input");
  const input = phoneField(page);
  await input.fill("01012345678");
  await select(input, 9);
  await input.press("Backspace");
  await expect(input).toHaveValue("010-123-5678");
  await expect(input).toHaveJSProperty("selectionStart", 7);

  await select(input, 4);
  await input.press("Backspace");
  await expect(input).toHaveValue("011-235-678");
  await expect(input).toHaveJSProperty("selectionStart", 2);

  await select(input, 3);
  await input.press("Delete");
  await expect(input).toHaveValue("011-356-78");
  await expect(input).toHaveJSProperty("selectionStart", 3);
});

test("국가번호가 붙은 번호를 붙여넣으면 0으로 시작하는 번호로 바꾼다", async ({
  page,
}) => {
  await page.goto("/demos/phone-input");
  const input = phoneField(page);
  await input.focus();
  await paste(input, "+82 10-1234-5678");
  await expect(input).toHaveValue("010-1234-5678");
  await paste(input, "+82 2-123-4567");
  await expect(input).toHaveValue("02-123-4567");
  await paste(input, "010.9876.5432");
  await expect(input).toHaveValue("010-9876-5432");

  await select(input, 4, 8);
  await paste(input, "1111");
  await expect(input).toHaveValue("010-1111-5432");
  await expect(input).toHaveJSProperty("selectionStart", 8);
});

test("최대 자릿수를 넘거나 숫자가 아닌 글자는 받지 않고 안내한다", async ({
  page,
}) => {
  await page.goto("/demos/phone-input");
  const input = phoneField(page);
  const message = page.locator(".phone-message");
  await input.fill("01012345678");
  await input.press("End");
  await input.press("9");
  await expect(input).toHaveValue("010-1234-5678");
  await expect(input).toHaveJSProperty("selectionStart", 13);
  await expect(message).toHaveText("번호는 11자리까지 입력할 수 있어요.");

  await input.press("a");
  await expect(input).toHaveValue("010-1234-5678");
  await expect(message).toHaveText("숫자만 입력할 수 있어요.");

  await select(input, 4, 8);
  await paste(input, "0101234567890");
  await expect(input).toHaveValue("010-1234-5678");
  await expect(input).toHaveJSProperty("selectionStart", 4);
  await expect(input).toHaveJSProperty("selectionEnd", 8);
  await expect(message).toHaveText("번호는 11자리까지 입력할 수 있어요.");

  await input.fill("0212345678");
  await expect(message).toHaveText(
    "숫자만 입력하면 돼요. 하이픈은 자동으로 들어가요.",
  );
  await input.press("1");
  await expect(input).toHaveValue("02-1234-5678");
  await expect(message).toHaveText("번호는 10자리까지 입력할 수 있어요.");
});

test("좁은 화면에서 미완성 번호를 막고 제출하면 문자를 보낼 번호를 보여 준다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/demos/phone-input");
  const name = page.getByLabel("예약자 이름", { exact: true });
  const input = phoneField(page);
  const message = page.locator(".phone-message");
  const submit = page.getByRole("button", { name: "예약 확인 문자 받기" });

  await submit.click();
  await expect(page.locator(".phone-name-message")).toHaveText(
    "예약자 이름을 입력해 주세요.",
  );
  await expect(name).toBeFocused();

  await name.fill("김산들");
  await submit.click();
  await expect(message).toHaveText("휴대폰 번호를 입력해 주세요.");
  await expect(input).toBeFocused();

  await input.fill("0101234");
  await submit.click();
  await expect(message).toHaveText("번호를 끝까지 입력해 주세요.");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toBeFocused();

  await input.fill("0311234567");
  await submit.click();
  await expect(message).toHaveText(
    "문자를 받을 수 있는 휴대폰 번호를 입력해 주세요.",
  );

  await input.fill("01012345678");
  await expect(input).not.toHaveAttribute("aria-invalid");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await submit.click();
  const done = page.locator(".phone-done");
  await expect(done).toBeFocused();
  await expect(done).toContainText("김산들님, 예약 확인 문자를 이 번호로");
  await expect(page.locator(".phone-number")).toHaveText("010-1234-5678");
  await expect(done).toContainText("예제라서 실제로 보내지 않아요.");

  await page.getByRole("button", { name: "처음부터 다시" }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveValue("");
});
