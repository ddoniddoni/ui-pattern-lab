import { expect, test, type Locator, type Page } from "@playwright/test";

// 파일 줄의 주 버튼. 접근 가능한 이름이 "파일 이름, 설명"으로 시작한다.
function file(page: Page, name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return page.getByRole("button", { name: new RegExp(`^${escaped},`) });
}

function more(page: Page, name: string) {
  return page.getByRole("button", { name: `${name} 더 보기`, exact: true });
}

function menuOf(page: Page, name: string) {
  return page.getByRole("menu", { name: `${name} 파일 동작` });
}

async function center(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("요소가 화면에 없어요.");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

test.beforeEach(async ({ page }) => {
  // 위치를 재는 동안 열림 애니메이션이 크기를 바꾸지 않게 한다.
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("오른쪽 클릭한 자리에 열고 Escape와 바깥 누르기로 닫으면 포커스를 돌려준다", async ({
  page,
}) => {
  await page.goto("/demos/context-menu");
  const target = file(page, "골목_엽서_시안.png");
  const menu = menuOf(page, "골목_엽서_시안.png");
  await expect(target).toHaveAttribute(
    "aria-keyshortcuts",
    "Shift+F10 ContextMenu",
  );
  await expect(page.locator(".context-hint")).toHaveText(
    "메뉴 키나 Shift+F10으로 동작 메뉴를 열 수 있어요.",
  );

  // 브라우저 기본 메뉴는 대상 줄에서만 막는다.
  const heading = page.locator(".context-head h2");
  const prevented = await heading.evaluate((element) => {
    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
    });
    element.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(prevented).toBe(false);

  await target.click({ button: "right", position: { x: 40, y: 20 } });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitem")).toHaveText([
    /이름 바꾸기/,
    "복제",
    "출력 대기열에 넣기",
    /삭제/,
  ]);
  await expect(menu.getByRole("menuitem").first()).toBeFocused();
  const targetBox = await target.boundingBox();
  const menuBox = await menu.boundingBox();
  expect(Math.abs(menuBox!.x - (targetBox!.x + 40))).toBeLessThan(2);
  expect(Math.abs(menuBox!.y - (targetBox!.y + 20))).toBeLessThan(2);

  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(target).toBeFocused();

  await target.click({ button: "right" });
  await expect(menu).toBeVisible();
  await heading.click();
  await expect(menu).toHaveCount(0);
  await expect(target).toBeFocused();

  // 바깥의 다른 버튼을 누르면 그 버튼이 포커스를 가진다.
  await target.click({ button: "right" });
  await expect(menu).toBeVisible();
  const other = file(page, "책방_명함_앞면.pdf");
  await other.click();
  await expect(menu).toHaveCount(0);
  await expect(other).toBeFocused();
  await expect(other).toHaveAttribute("aria-pressed", "true");
});

test("Shift+F10과 메뉴 키로 열고 방향키, Home, End, 초성으로 이동해 Enter로 실행한다", async ({
  page,
}) => {
  await page.goto("/demos/context-menu");
  const target = file(page, "골목_엽서_시안.png");
  const menu = menuOf(page, "골목_엽서_시안.png");
  const item = (name: string) => menu.getByRole("menuitem", { name });
  const message = page.locator(".context-message");

  await target.focus();
  await page.keyboard.press("Shift+F10");
  await expect(menu).toBeVisible();
  await expect(item("이름 바꾸기")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(item("복제")).toBeFocused();
  await page.keyboard.press("End");
  await expect(item("삭제")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(item("이름 바꾸기")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(item("삭제")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(item("이름 바꾸기")).toBeFocused();

  // 한글 자판의 ㅊ은 초성이 같은 '출력 대기열에 넣기'로 옮긴다.
  await item("이름 바꾸기").dispatchEvent("keydown", { key: "ㅊ" });
  await expect(item("출력 대기열에 넣기")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveCount(0);
  await expect(target).toBeFocused();
  await expect(message).toHaveText(
    "골목_엽서_시안.png 파일을 출력 대기열에 넣었어요. 예제라서 실제로 출력하지 않아요.",
  );
  await expect(target).toHaveAccessibleName(/출력 대기$/);
  await expect(page.locator(".context-count")).toHaveText("출력 대기 2개");

  // 이미 대기열에 있으면 항목은 보이지만 실행되지 않는다.
  await page.keyboard.press("ContextMenu");
  await expect(menu).toBeVisible();
  await expect(item("출력 대기열에 넣기")).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await item("이름 바꾸기").dispatchEvent("keydown", { key: "ㅊ" });
  await page.keyboard.press("Enter");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(target).toBeFocused();

  await page.keyboard.press("Shift+F10");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(message).toHaveText(
    "골목_엽서_시안 복사본.png 파일을 만들었어요.",
  );
  await expect(file(page, "골목_엽서_시안 복사본.png")).toBeVisible();
  await expect(target).toBeFocused();

  // Tab은 메뉴를 닫고 연 곳 다음 요소로 옮긴다.
  await page.keyboard.press("Shift+F10");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(menu).toHaveCount(0);
  await expect(more(page, "골목_엽서_시안.png")).toBeFocused();
});

test("더 보기 버튼이 같은 메뉴를 열고 다시 누르면 닫는다", async ({ page }) => {
  await page.goto("/demos/context-menu");
  const button = more(page, "동네장터_포스터.pdf");
  const menu = menuOf(page, "동네장터_포스터.pdf");
  await expect(button).toHaveAttribute("aria-haspopup", "menu");
  await expect(button).toHaveAttribute("aria-expanded", "false");

  await button.click();
  await expect(menu).toBeVisible();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(menu.getByRole("menuitem").first()).toBeFocused();
  // 버튼 아래에서 오른쪽 끝을 맞춰 연다.
  const buttonBox = await button.boundingBox();
  const menuBox = await menu.boundingBox();
  const menuRight = menuBox!.x + menuBox!.width;
  const buttonRight = buttonBox!.x + buttonBox!.width;
  expect(Math.abs(menuRight - buttonRight)).toBeLessThan(2);
  expect(menuBox!.y).toBeGreaterThan(buttonBox!.y + buttonBox!.height);

  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("aria-expanded", "false");

  await page.keyboard.press("Enter");
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitem").first()).toBeFocused();
  await button.click();
  await expect(menu).toHaveCount(0);
  await expect(button).toBeFocused();
});

test("화면 가장자리에서 열면 메뉴를 안쪽으로 옮긴다", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/demos/context-menu");
  const target = file(page, "카페_메뉴판_최종.pdf");
  const menu = menuOf(page, "카페_메뉴판_최종.pdf");
  const scene = page.locator(".context-scene");
  await target.evaluate((element) => element.scrollIntoView({ block: "end" }));

  const { box } = await center(target);
  const click = { x: box.width - 4, y: box.height - 4 };
  await target.click({ button: "right", position: click });
  await expect(menu).toBeVisible();

  const menuBox = (await menu.boundingBox())!;
  const sceneBox = (await scene.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(viewport.width - 7);
  expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(viewport.height - 7);
  expect(menuBox.x).toBeGreaterThanOrEqual(sceneBox.x);
  expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(
    sceneBox.x + sceneBox.width,
  );
  // 오른쪽 끝에서 눌렀으므로 누른 자리의 왼쪽으로 펼친다.
  expect(menuBox.x).toBeLessThan(box.x + click.x);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

test("삭제는 확인을 한 번 더 받고 지운 뒤 다음 파일로 포커스를 옮긴다", async ({
  page,
}) => {
  await page.goto("/demos/context-menu");
  const name = "동네장터_포스터.pdf";
  const button = more(page, name);
  const confirm = page.getByRole("alertdialog", {
    name: `${name} 파일을 삭제할까요?`,
  });

  await button.click();
  await menuOf(page, name).getByRole("menuitem", { name: "삭제" }).click();
  await expect(menuOf(page, name)).toHaveCount(0);
  await expect(confirm).toBeVisible();
  await expect(confirm.getByRole("button", { name: "취소" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(confirm).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(file(page, name)).toBeVisible();

  await file(page, name).focus();
  await page.keyboard.press("Delete");
  await expect(confirm).toBeVisible();
  const cancel = confirm.getByRole("button", { name: "취소" });
  const remove = confirm.getByRole("button", { name: "삭제" });
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(remove).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(remove).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(confirm).toHaveCount(0);
  await expect(file(page, name)).toHaveCount(0);
  await expect(page.locator(".context-message")).toHaveText(
    `${name} 파일을 삭제했어요.`,
  );
  await expect(file(page, "카페_메뉴판_최종.pdf")).toBeFocused();
});

test("이름 바꾸기는 줄 안에서 고치고 저장이나 취소 뒤 그 파일로 돌아온다", async ({
  page,
}) => {
  await page.goto("/demos/context-menu");
  const target = file(page, "책방_명함_앞면.pdf");
  const input = page.getByRole("textbox", { name: "새 파일 이름" });

  await target.click({ button: "right" });
  await page.getByRole("menuitem", { name: "이름 바꾸기" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("책방_명함_앞면.pdf");
  await page.keyboard.press("Escape");
  await expect(input).toHaveCount(0);
  await expect(target).toBeFocused();

  await page.keyboard.press("F2");
  await expect(input).toBeFocused();
  await input.fill("");
  await page.keyboard.press("Enter");
  await expect(page.locator(".context-rename-message")).toHaveText(
    "파일 이름을 입력해 주세요.",
  );
  await input.fill("책방_명함_최종.pdf");
  await page.keyboard.press("Enter");
  const renamed = file(page, "책방_명함_최종.pdf");
  await expect(renamed).toBeFocused();
  await expect(page.locator(".context-message")).toHaveText(
    "책방_명함_앞면.pdf 파일 이름을 바꿨어요. 새 이름: 책방_명함_최종.pdf",
  );
});

test("터치로 0.5초 길게 누르면 열리고 짧게 누르면 열리지 않는다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/context-menu");
  const target = file(page, "골목_엽서_시안.png");
  const menu = menuOf(page, "골목_엽서_시안.png");
  const { x, y } = await center(target);
  const touch = { pointerType: "touch", isPrimary: true, pointerId: 7 };
  const point = { ...touch, clientX: x, clientY: y };

  await target.dispatchEvent("pointerdown", point);
  await page.clock.runFor(300);
  await target.dispatchEvent("pointerup", point);
  await page.clock.runFor(500);
  await expect(menu).toHaveCount(0);

  // 누른 채 손가락이 크게 움직이면 스크롤로 보고 열지 않는다.
  await target.dispatchEvent("pointerdown", point);
  await target.dispatchEvent("pointermove", { ...point, clientY: y + 30 });
  await page.clock.runFor(600);
  await expect(menu).toHaveCount(0);
  await target.dispatchEvent("pointerup", point);

  await target.dispatchEvent("pointerdown", point);
  await page.clock.runFor(500);
  await expect(menu).toBeVisible();
  const menuBox = (await menu.boundingBox())!;
  expect(Math.abs(menuBox.x - x)).toBeLessThan(2);
  await target.dispatchEvent("pointerup", point);
  // 손을 떼며 생기는 클릭은 줄을 선택하지 않는다.
  await target.dispatchEvent("click");
  await expect(target).toHaveAttribute("aria-pressed", "false");
  await expect(menu).toBeVisible();

  await page.locator(".context-head h2").dispatchEvent("pointerdown", touch);
  await expect(menu).toHaveCount(0);
});
