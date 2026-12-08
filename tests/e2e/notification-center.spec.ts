import { expect, test, type Page } from "@playwright/test";

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function bell(page: Page) {
  return page.getByRole("button", { name: /^알림, / });
}

function panel(page: Page) {
  return page.getByRole("dialog", { name: "알림" });
}

function title(page: Page) {
  return panel(page).getByRole("heading", { name: "알림", level: 2 });
}

// 알림 줄의 주 버튼. 이름은 "읽지 않음, 제목, 오늘 10:24, 설명" 순서다.
function row(page: Page, name: string) {
  return panel(page).getByRole("button", {
    name: new RegExp(`^(읽지 않음, )?${escapeRegExp(name)},`),
  });
}

function status(page: Page) {
  return page.locator('.noti-center [role="status"]');
}

function list(page: Page, name: string) {
  return panel(page).getByRole("list", { name });
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("열면 패널 제목으로 포커스를 옮기고 Escape와 바깥 누르기로 닫으면 종 버튼으로 돌려준다", async ({
  page,
}) => {
  await page.goto("/demos/notification-center");
  await expect(bell(page)).toHaveAccessibleName("알림, 읽지 않음 3개");
  await expect(bell(page)).toHaveAttribute("aria-expanded", "false");
  await expect(panel(page)).toBeHidden();

  await bell(page).click();
  await expect(panel(page)).toBeVisible();
  await expect(title(page)).toBeFocused();
  await expect(bell(page)).toHaveAttribute("aria-expanded", "true");
  await expect(panel(page).getByRole("heading", { level: 3 })).toHaveText([
    "오늘",
    "어제",
    "이전",
  ]);
  await expect(list(page, "오늘").locator(".noti-open")).toHaveCount(2);
  await expect(list(page, "어제").locator(".noti-open")).toHaveCount(2);
  await expect(list(page, "이전").locator(".noti-open")).toHaveCount(1);
  await expect(row(page, "책방 명함 시안 승인")).toHaveAccessibleName(
    "읽지 않음, 책방 명함 시안 승인, 오늘 10:24, 손님이 앞면 시안을 승인했어요. 출력 대기열에 올릴 수 있어요.",
  );

  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(bell(page)).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(title(page)).toBeFocused();
  await page.getByRole("heading", { name: "작업실", exact: true }).click();
  await expect(panel(page)).toBeHidden();
  await expect(bell(page)).toBeFocused();
});

test("알림을 누르면 읽음으로 바꾸고 그 화면을 연다", async ({ page }) => {
  await page.goto("/demos/notification-center");
  await bell(page).click();
  await row(page, "책방 명함 시안 승인").click();

  await expect(panel(page)).toBeHidden();
  await expect(bell(page)).toBeFocused();
  await expect(bell(page)).toHaveAccessibleName("알림, 읽지 않음 2개");
  await expect(
    page.locator(".noti-screen").getByRole("heading", { name: "시안 확인" }),
  ).toBeVisible();
  await expect(page.locator(".noti-message")).toHaveText(
    "책방 명함 시안 승인 알림에서 시안 확인 화면을 열었어요.",
  );

  await bell(page).click();
  await expect(row(page, "책방 명함 시안 승인")).toHaveAccessibleName(
    /^책방 명함 시안 승인, 오늘 10:24,/,
  );
  await expect(
    panel(page).getByRole("tab", { name: "읽지 않음 2개" }),
  ).toBeVisible();
});

test("모두 읽음은 한 번에 처리하고 개수를 알린다", async ({ page }) => {
  await page.goto("/demos/notification-center");
  await bell(page).click();
  const readAll = panel(page).getByRole("button", {
    name: "모두 읽음",
    exact: true,
  });
  await expect(readAll).toHaveAttribute("aria-disabled", "false");

  await readAll.click();
  await expect(status(page)).toHaveText("알림 3개를 모두 읽음으로 바꿨어요.");
  await expect(bell(page)).toHaveAccessibleName("알림, 읽지 않은 알림 없음");
  await expect(readAll).toHaveAttribute("aria-disabled", "true");
  await expect(readAll).toBeFocused();
  await expect(page.locator(".noti-badge")).toHaveCount(0);
  await expect(panel(page).locator(".noti-row[data-unread]")).toHaveCount(0);
  await expect(
    panel(page).getByRole("tab", { name: "읽지 않음 0개" }),
  ).toBeVisible();
});

test("지우면 5초 동안 되돌리기를 남기고 되돌리면 같은 자리로 돌아온다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/notification-center");
  await bell(page).click();
  const name = "카페 메뉴판 결제 완료(샘플)";

  await panel(page)
    .getByRole("button", { name: `${name} 알림 지우기` })
    .click();
  const undo = panel(page).getByRole("button", {
    name: `${name} 알림 되돌리기`,
  });
  await expect(undo).toBeFocused();
  await expect(row(page, name)).toHaveCount(0);
  await expect(list(page, "오늘").locator(".noti-undo")).toContainText(
    "지웠어요",
  );
  await expect(status(page)).toHaveText(
    `${name} 알림을 지웠어요. 5초 안에 되돌릴 수 있어요.`,
  );
  await expect(bell(page)).toHaveAccessibleName("알림, 읽지 않음 2개");

  await undo.click();
  await expect(row(page, name)).toBeFocused();
  await expect(undo).toHaveCount(0);
  await expect(
    list(page, "오늘").locator(".noti-open").nth(1),
  ).toHaveAccessibleName(new RegExp(`^읽지 않음, ${escapeRegExp(name)},`));
  await expect(status(page)).toHaveText(`${name} 알림을 되돌렸어요.`);
  await expect(bell(page)).toHaveAccessibleName("알림, 읽지 않음 3개");

  // 되돌리지 않으면 5초 뒤에 사라지고 포커스는 패널 제목으로 간다.
  const poster = "동네장터 포스터 출력 완료";
  await panel(page)
    .getByRole("button", { name: `${poster} 알림 지우기` })
    .click();
  const posterUndo = panel(page).getByRole("button", {
    name: `${poster} 알림 되돌리기`,
  });
  await expect(posterUndo).toBeFocused();
  await page.clock.runFor(3000);
  await expect(posterUndo).toBeVisible();
  await page.clock.runFor(2100);
  await expect(posterUndo).toHaveCount(0);
  await expect(title(page)).toBeFocused();
  await expect(row(page, poster)).toHaveCount(0);
  await expect(list(page, "어제").locator(".noti-open")).toHaveCount(1);
});

test("패널이 열려 있을 때 온 새 알림은 목록을 밀지 않고 버튼으로 모은다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/demos/notification-center");

  await page.getByRole("button", { name: "새 알림 받기" }).click();
  await expect(
    page.getByRole("button", { name: "새 알림 오는 중" }),
  ).toHaveAttribute("aria-disabled", "true");
  await bell(page).click();
  const first = row(page, "책방 명함 시안 승인");
  const before = await first.boundingBox();

  await page.clock.runFor(3100);
  const pill = panel(page).getByRole("button", { name: "새 알림 1개" });
  await expect(pill).toBeVisible();
  await expect(status(page)).toHaveText(
    "새 알림 1개가 왔어요. 목록 위 버튼으로 볼 수 있어요.",
  );
  await expect(bell(page)).toHaveAccessibleName("알림, 읽지 않음 4개");
  await expect(row(page, "책방 명함 출력 완료")).toHaveCount(0);
  const after = await first.boundingBox();
  expect(after?.y).toBeCloseTo(before?.y ?? Number.NaN, 0);

  await pill.click();
  await expect(pill).toHaveCount(0);
  await expect(row(page, "책방 명함 출력 완료")).toBeFocused();
  await expect(
    list(page, "오늘").locator(".noti-open").first(),
  ).toHaveAccessibleName(/^읽지 않음, 책방 명함 출력 완료, 오늘 10:31,/);

  // 닫혀 있을 때 온 알림은 바로 목록에 넣고 한 번 알린다.
  await page.keyboard.press("Escape");
  await expect(bell(page)).toBeFocused();
  await page.getByRole("button", { name: "새 알림 받기" }).click();
  await page.clock.runFor(3100);
  await expect(status(page)).toHaveText("새 알림: 카페 메뉴판 시안 승인");
  await expect(bell(page)).toHaveAccessibleName("알림, 읽지 않음 5개");
  await bell(page).click();
  await expect(row(page, "카페 메뉴판 시안 승인")).toBeVisible();
  await expect(pill).toHaveCount(0);
});

test("탭으로 읽지 않은 알림만 거르고 방향키로 탭을 바꾼다", async ({
  page,
}) => {
  await page.goto("/demos/notification-center");
  await bell(page).click();
  const all = panel(page).getByRole("tab", { name: "전체 5개" });
  const unread = panel(page).getByRole("tab", { name: "읽지 않음 3개" });
  await expect(all).toHaveAttribute("aria-selected", "true");
  await expect(unread).toHaveAttribute("tabindex", "-1");

  await all.focus();
  await page.keyboard.press("ArrowRight");
  await expect(unread).toBeFocused();
  await expect(unread).toHaveAttribute("aria-selected", "true");
  await expect(panel(page).locator(".noti-open")).toHaveCount(3);
  await expect(row(page, "골목 엽서 수정 요청")).toHaveCount(0);
  await expect(panel(page).getByRole("heading", { level: 3 })).toHaveText([
    "오늘",
    "어제",
  ]);

  await page.keyboard.press("Home");
  await expect(all).toBeFocused();
  await expect(panel(page).locator(".noti-open")).toHaveCount(5);

  await unread.click();
  await panel(page)
    .getByRole("button", { name: "모두 읽음", exact: true })
    .click();
  await expect(panel(page).getByText("읽지 않은 알림이 없어요.")).toBeVisible();
  await expect(
    panel(page).getByRole("tab", { name: "읽지 않음 0개" }),
  ).toHaveAttribute("aria-selected", "true");
});

test("320px 화면에서도 패널이 화면 안에 들어온다", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/demos/notification-center");
  await bell(page).click();
  await expect(panel(page)).toBeVisible();
  const box = await panel(page).boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
