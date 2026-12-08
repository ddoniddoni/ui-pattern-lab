import { expect, test, type Locator, type Page } from "@playwright/test";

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

function chips(page: Page) {
  return page
    .getByRole("list", { name: "후기 키워드 목록" })
    .getByRole("listitem");
}

test("Enter와 쉼표로 키워드를 칩으로 만들고 추가를 알린다", async ({
  page,
}) => {
  await page.goto("/demos/tag-input");
  const input = page.getByLabel("후기 키워드", { exact: true });
  await expect(chips(page)).toHaveText(["계곡 소리"]);

  await input.fill("조용함");
  await input.press("Enter");
  await expect(chips(page)).toHaveText(["계곡 소리", "조용함"]);
  await expect(input).toHaveValue("");
  await expect(page.locator(".tag-announce")).toHaveText(
    "조용함 태그를 추가했어요. 모두 2개",
  );

  await input.pressSequentially("별 보기,");
  await expect(chips(page)).toHaveText(["계곡 소리", "조용함", "별 보기"]);
  await expect(input).toHaveValue("");
  await expect(page.locator(".tag-count")).toHaveText("3/8");
});

test("쉼표로 이어진 글을 붙여넣으면 나눠서 넣는다", async ({ page }) => {
  await page.goto("/demos/tag-input");
  const input = page.getByLabel("후기 키워드", { exact: true });

  await paste(input, "조용함, 별 보기, 장작");
  await expect(chips(page)).toHaveText([
    "계곡 소리",
    "조용함",
    "별 보기",
    "장작",
  ]);
  await expect(input).toHaveValue("");
  await expect(page.locator(".tag-announce")).toHaveText(
    "태그 3개를 추가했어요. 모두 4개",
  );
  // 넣은 키워드는 추천 목록에서 빠진다.
  await expect(page.getByRole("button", { name: "장작 추가" })).toHaveCount(0);
});

test("대소문자와 앞뒤 공백만 다른 키워드는 막고 기존 칩을 강조한다", async ({
  page,
}) => {
  await page.goto("/demos/tag-input");
  const input = page.getByLabel("후기 키워드", { exact: true });
  const message = page.locator(".tag-message");

  await input.fill("  계곡 소리 ");
  await input.press("Enter");
  await expect(chips(page)).toHaveCount(1);
  await expect(input).toHaveValue("");
  await expect(message).toHaveText("‘계곡 소리’ 키워드는 이미 있어요.");
  await expect(chips(page).first()).toHaveAttribute("data-flash", "true");
  await expect(chips(page).first()).not.toHaveAttribute("data-flash");

  await input.fill("Wi-Fi");
  await input.press("Enter");
  await input.fill("wi-fi");
  await input.press("Enter");
  await expect(chips(page)).toHaveText(["계곡 소리", "Wi-Fi"]);
  await expect(message).toHaveText("‘Wi-Fi’ 키워드는 이미 있어요.");
});

test("빈 입력에서 Backspace를 처음 누르면 고르고 한 번 더 누르면 지운다", async ({
  page,
}) => {
  await page.goto("/demos/tag-input");
  const input = page.getByLabel("후기 키워드", { exact: true });
  const message = page.locator(".tag-message");
  await paste(input, "조용함, 장작");
  await input.focus();

  await input.press("Backspace");
  await expect(chips(page).last()).toHaveAttribute("data-selected", "true");
  await expect(message).toHaveText("한 번 더 누르면 장작 태그를 지워요.");
  await input.press("Escape");
  await expect(chips(page).last()).not.toHaveAttribute("data-selected");

  await input.press("Backspace");
  await input.press("Backspace");
  await expect(chips(page)).toHaveText(["계곡 소리", "조용함"]);
  await expect(page.locator(".tag-announce")).toHaveText(
    "장작 태그를 지웠어요. 남은 태그 2개",
  );

  await page.getByRole("button", { name: "조용함 태그 삭제" }).click();
  await expect(chips(page)).toHaveText(["계곡 소리"]);
  await expect(input).toBeFocused();
});

test("최대 개수와 길이를 넘으면 메시지 줄에 이유를 알린다", async ({
  page,
}) => {
  await page.goto("/demos/tag-input");
  const input = page.getByLabel("후기 키워드", { exact: true });
  const message = page.locator(".tag-message");

  await input.fill("밤하늘이 정말 맑았던 산장");
  await expect(message).toHaveText(
    "키워드는 12자까지 쓸 수 있어요. 지금 14자예요.",
  );
  await input.press("Enter");
  await expect(chips(page)).toHaveCount(1);
  await expect(input).toHaveValue("밤하늘이 정말 맑았던 산장");

  await input.fill("");
  await paste(
    input,
    "조용함, 별 보기, 장작, 따뜻한 온돌, 아침 식사, 반려견 동반, 계곡 산책, 숲길",
  );
  await expect(chips(page)).toHaveCount(8);
  await expect(page.locator(".tag-count")).toHaveText("8/8");
  await expect(message).toHaveText(
    "키워드는 8개까지 넣을 수 있어요. 1개는 넣지 못했어요.",
  );

  await input.fill("카페");
  await input.press("Enter");
  await expect(chips(page)).toHaveCount(8);
  await expect(input).toHaveValue("카페");
  await expect(message).toHaveText("키워드는 8개까지 넣을 수 있어요.");
});

test("한글 조합 중에 누른 Enter는 태그를 만들지 않는다", async ({ page }) => {
  await page.goto("/demos/tag-input");
  const input = page.getByLabel("후기 키워드", { exact: true });

  await input.fill("장작");
  await input.evaluate((element) => {
    element.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        code: "Enter",
        isComposing: true,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  await expect(input).toHaveValue("장작");
  await expect(chips(page)).toHaveCount(1);

  await input.press("Enter");
  await expect(chips(page)).toHaveText(["계곡 소리", "장작"]);
});

test("추천 키워드를 누르면 바로 추가하고 후기에 붙이면 결과로 포커스를 옮긴다", async ({
  page,
}) => {
  await page.goto("/demos/tag-input");
  const input = page.getByLabel("후기 키워드", { exact: true });

  await page.getByRole("button", { name: "별 보기 추가" }).click();
  await expect(chips(page)).toHaveText(["계곡 소리", "별 보기"]);
  await expect(page.getByRole("button", { name: "장작 추가" })).toBeFocused();

  await page.getByRole("button", { name: "계곡 소리 태그 삭제" }).click();
  await page.getByRole("button", { name: "별 보기 태그 삭제" }).click();
  await page.getByRole("button", { name: "후기에 붙이기" }).click();
  await expect(page.locator(".tag-message")).toHaveText(
    "키워드를 하나 이상 넣어 주세요.",
  );
  await expect(input).toBeFocused();

  await input.fill("조용함");
  await input.press("Enter");
  await page.getByRole("button", { name: "후기에 붙이기" }).click();
  const done = page.locator(".tag-done");
  await expect(done).toContainText("키워드 1개를 후기에 붙였어요.");
  await expect(done).toContainText("예제라서 후기를 실제로 올리지 않아요.");
  await expect(done).toBeFocused();

  await page.getByRole("button", { name: "처음부터 다시" }).click();
  await expect(input).toBeFocused();
  await expect(chips(page)).toHaveText(["계곡 소리"]);
});
