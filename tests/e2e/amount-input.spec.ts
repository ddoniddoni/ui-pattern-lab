import { expect, test, type Locator } from "@playwright/test";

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

test("중간에 연속 입력하거나 범위를 교체해도 새 숫자 뒤에 커서가 남는다", async ({
  page,
}) => {
  await page.goto("/demos/amount-input");
  const input = page.getByRole("textbox", { name: /얼마를 보낼까요/ });
  await input.pressSequentially("12345");
  await expect(input).toHaveValue("12,345");
  await expect(page.getByRole("status")).toHaveText("일만 이천삼백사십오 원");
  await select(input, 2);
  await input.pressSequentially("98");
  await expect(input).toHaveValue("1,298,345");
  await expect(input).toHaveJSProperty("selectionStart", 5);
  await select(input, 2, 6);
  await input.press("7");
  await expect(input).toHaveValue("17,345");
  await expect(input).toHaveJSProperty("selectionStart", 2);
  await input.fill("000");
  await expect(input).toHaveValue("0");
  await input.press("8");
  await expect(input).toHaveValue("8");
  await input.press("Backspace");
  await expect(input).toHaveValue("");
});

test("쉼표 바로 옆의 Backspace와 Delete는 각각 앞뒤 숫자를 지운다", async ({
  page,
}) => {
  await page.goto("/demos/amount-input");
  const input = page.getByRole("textbox");
  await input.fill("12345");
  await select(input, 3);
  await input.press("Backspace");
  await expect(input).toHaveValue("1,345");
  await expect(input).toHaveJSProperty("selectionStart", 1);
  await input.fill("12345");
  await select(input, 2);
  await input.press("Delete");
  await expect(input).toHaveValue("1,245");
  await expect(input).toHaveJSProperty("selectionStart", 3);
  await select(input, 1, 2);
  await input.press("Backspace");
  await expect(input).toHaveValue("1,245");
});

test("원화 표시를 붙여넣고 잘못된 금액은 선택 구간과 기존 값까지 보존한다", async ({
  page,
}) => {
  await page.goto("/demos/amount-input");
  const input = page.getByRole("textbox");
  await input.focus();
  await paste(input, " ₩12,000원 ");
  await expect(input).toHaveValue("12,000");
  await select(input, 1, 4);
  for (const invalid of ["-500", "2.50", "2만원", "12,34", "1234567890"]) {
    await paste(input, invalid);
    await expect(input).toHaveValue("12,000");
    await expect(input).toHaveJSProperty("selectionStart", 1);
    await expect(input).toHaveJSProperty("selectionEnd", 4);
  }
  await expect(page.getByRole("status")).toContainText("9자리");
  await paste(input, "３４");
  await expect(input).toHaveValue("13,400");
  await expect(input).toHaveJSProperty("selectionStart", 4);
});

test("좁은 화면에서 전액, 잔액 초과, 지우기와 테마 변경 중 입력 위치가 유지된다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 590 });
  await page.goto("/patterns/amount-input");
  const input = page.getByRole("textbox", { name: /얼마를 보낼까요/ });
  await input.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const bounds = await input.boundingBox();
  await page.getByRole("button", { name: "5만 원 더하기" }).click();
  await expect(input).toHaveValue("50,000");
  await expect(page.locator(".transfer-digits")).toHaveText("1,200,000원");
  await page.getByRole("button", { name: "전액" }).click();
  await expect(input).toHaveValue("1,250,000");
  await expect(
    page.getByRole("button", { name: "1만 원 더하기", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "다크", exact: true }).click();
  await expect(input).toHaveValue("1,250,000");
  await input.fill("999999999");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(
    "잔액보다 998,749,999원 많아요.",
  );
  expect(await input.boundingBox()).toEqual(bounds);
  await input.press("9");
  await expect(input).toHaveValue("999,999,999");
  await expect(input).toHaveAccessibleDescription(/9자리/);
  await page.getByRole("button", { name: "금액 지우기" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
  await expect(input).toHaveAttribute("aria-invalid", "false");
  expect(await input.boundingBox()).toEqual(bounds);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
