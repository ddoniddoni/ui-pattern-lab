import { expect, test, type Page } from "@playwright/test";

async function openDemo(page: Page) {
  await page.goto("/demos/command-palette");
  const opener = page.getByRole("button", { name: "명령 찾기", exact: true });
  await expect(opener).toBeVisible();
  const dialog = page.getByRole("dialog", { name: "명령 찾기" });
  return {
    opener,
    dialog,
    input: dialog.getByRole("combobox", { name: "명령 찾기" }),
    labels: dialog.locator(".command-label"),
    count: dialog.getByRole("status"),
    message: page.locator(".palette-message"),
  };
}

test("버튼과 단축키로 열고 닫으면 연 곳으로 포커스를 돌려준다", async ({
  page,
}) => {
  const { opener, dialog, input } = await openDemo(page);
  const search = page.getByRole("searchbox", { name: "주문 검색" });
  const close = dialog.getByRole("button", { name: "닫기" });

  // 데모 영역 밖에 포커스가 있으면 단축키를 가로채지 않는다.
  await page.getByRole("button", { name: "라이트" }).focus();
  await page.keyboard.press("ControlOrMeta+K");
  await expect(dialog).toHaveCount(0);

  await opener.click();
  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();

  await search.focus();
  await page.keyboard.press("ControlOrMeta+K");
  await expect(input).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("ControlOrMeta+K");
  await expect(dialog).toHaveCount(0);
  await expect(search).toBeFocused();

  await opener.click();
  await page.locator(".command-scrim").click({ position: { x: 8, y: 8 } });
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("일부 글자와 초성으로 거르고 앞부분이 맞는 명령을 위로 올린다", async ({
  page,
}) => {
  const { opener, dialog, input, labels, count } = await openDemo(page);
  await opener.click();
  await expect(dialog.getByRole("option")).toHaveCount(6);
  await expect(count).toHaveText("전체 명령 6개");

  await input.fill("ㅇㅅ");
  await expect(labels).toHaveText(["인쇄 시작", "인쇄 완료로 표시"]);
  await expect(dialog.getByRole("option").first().locator("b")).toHaveText([
    "인쇄",
  ]);
  await expect(count).toHaveText("결과 2개");

  await input.fill("주문");
  await expect(labels).toHaveText(["주문 검색", "새 주문 만들기"]);

  await input.fill("ㅈㅁㅂㄱ");
  await expect(labels).toHaveText(["작업 목록 보기 전환"]);

  await input.fill("다크");
  await expect(labels).toHaveText(["데모 테마 바꾸기"]);

  await input.fill("팩스 보내기");
  await expect(dialog.getByRole("option")).toHaveCount(0);
  await expect(dialog.locator(".command-empty")).toContainText(
    "찾는 명령이 없어요",
  );
  await expect(count).toHaveText("찾는 명령이 없어요");
});

test("방향키와 Enter로 실행하고 최근 명령 3개를 먼저 보여 준다", async ({
  page,
}) => {
  const { opener, dialog, input, message } = await openDemo(page);
  const order = (no: string) =>
    page
      .getByRole("listitem")
      .filter({ hasText: no })
      .locator(".palette-badge");

  await opener.click();
  await input.fill("ㅇㅅ");
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(message).toHaveText("A-1042 골목 산책 엽서 인쇄를 시작했어요.");
  await expect(order("A-1042")).toHaveText("인쇄 중");

  await opener.click();
  await input.fill("인쇄");
  await page.keyboard.press("ArrowDown");
  await expect(dialog.getByRole("option").nth(1)).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("Enter");
  await expect(message).toHaveText("A-1042 골목 산책 엽서 인쇄를 마쳤어요.");
  await expect(order("A-1042")).toHaveText("완료");

  // 텍스트 입력 밖에서 누른 N은 새 주문 만들기를 실행한다.
  await expect(opener).toBeFocused();
  await page.keyboard.press("n");
  await expect(message).toHaveText("A-1045 독립 잡지 표지 주문을 만들었어요.");

  await opener.click();
  const recent = dialog.getByRole("group", { name: "최근 실행" });
  await expect(recent.getByRole("option")).toHaveCount(3);
  await expect(recent.locator(".command-label")).toHaveText([
    "새 주문 만들기",
    "인쇄 완료로 표시",
    "인쇄 시작",
  ]);
  await expect(dialog.getByRole("option").first()).toHaveAttribute(
    "aria-selected",
    "true",
  );

  // 다른 곳으로 포커스를 옮기는 명령은 연 버튼으로 되돌리지 않는다.
  await input.fill("ㅈㅁㄱ");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("searchbox", { name: "주문 검색" }),
  ).toBeFocused();

  await opener.click();
  await expect(recent.locator(".command-label")).toHaveText([
    "주문 검색",
    "새 주문 만들기",
    "인쇄 완료로 표시",
  ]);
});

test("데모 테마 명령은 작업판만 바꾸고 사이트 테마 저장값은 그대로 둔다", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("ui-pattern-lab-theme", "light"),
  );
  const { opener, input, message } = await openDemo(page);
  const root = page.locator(".demo-root");
  const scene = page.locator(".palette-scene");
  const storage = () =>
    page.evaluate(() => JSON.stringify({ ...localStorage }));
  const before = await storage();
  const hostTheme = await root.getAttribute("data-demo-theme");
  const flipped = hostTheme === "dark" ? "light" : "dark";

  await opener.click();
  await input.fill("ㄷㅁㅌㅁ");
  await page.keyboard.press("Enter");
  await expect(scene).toHaveAttribute("data-scheme", flipped);
  await expect(scene).toHaveCSS("color-scheme", flipped);
  await expect(message).toContainText("사이트 테마는 그대로예요.");

  await opener.click();
  await input.fill("테마");
  await page.keyboard.press("Enter");
  await expect(scene).toHaveAttribute("data-scheme", hostTheme ?? "light");

  expect(await storage()).toBe(before);
  expect(
    await page.evaluate(() => localStorage.getItem("ui-pattern-lab-theme")),
  ).toBe("light");
  await expect(root).toHaveAttribute("data-demo-theme", hostTheme ?? "light");
  expect(new URL(page.url()).searchParams.get("theme")).toBeNull();
});
