import { expect, test, type Locator, type Page } from "@playwright/test";

// 예제는 2026년 12월 8일 화요일을 기준으로 다음 주 월요일부터 금요일까지 보여 준다.
// 월요일 마감: 오전 10시, 오후 1시 30분, 2시, 4시
function picker(page: Page) {
  const days = page.getByRole("radiogroup", { name: "상담 날짜" });
  const slots = page.getByRole("radiogroup", { name: "시작 시각" });
  const lengths = page.getByRole("group", { name: "상담 시간" });
  return {
    days,
    slots,
    day: (name: string) => days.getByRole("radio", { name }),
    /** "12월 14일 월요일 오후 2시 30분, 예약 가능"처럼 이름 전체로 찾는다. */
    slot: (name: string) => slots.getByRole("radio", { name, exact: true }),
    checked: slots.locator('[role="radio"][aria-checked="true"]'),
    message: page.locator(".slot-message"),
    short: lengths.getByRole("radio", { name: "30분" }),
    long: lengths.getByRole("radio", { name: "1시간" }),
    submit: page.getByRole("button", { name: "이 시간으로 상담 신청" }),
  };
}

const monday = "12월 14일 월요일";

async function expectPicked(radio: Locator) {
  await expect(radio).toBeFocused();
  await expect(radio).toHaveAttribute("aria-checked", "true");
  await expect(radio).toHaveAttribute("tabindex", "0");
}

test("칸을 고르면 요약 줄이 바뀌고 날짜를 바꾸면 고른 칸을 지운다", async ({
  page,
}) => {
  await page.goto("/demos/time-slot-picker");
  const { day, slot, checked, message } = picker(page);

  await expect(day(`${monday}, 시작 가능 8칸`)).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(day("12월 15일 화요일, 시작 가능 9칸")).toBeVisible();
  await expect(day("12월 17일 목요일, 시작 가능 7칸")).toBeVisible();
  await expect(checked).toHaveCount(0);
  await expect(message).toHaveText("마감된 칸은 방향키가 건너뛰어요");

  const afternoon = slot(`${monday} 오후 2시 30분, 예약 가능`);
  await afternoon.click();
  await expect(afternoon).toHaveAttribute("aria-checked", "true");
  await expect(message).toHaveAttribute("data-tone", "selected");
  await expect(message).toHaveText(`${monday} 오후 2시 30분부터 3시까지`);

  // 마감된 칸도 자리를 지키고 이름에 까닭을 담는다.
  const closed = slot(`${monday} 오후 4시, 마감, 다른 상담`);
  await expect(closed).toHaveAttribute("aria-disabled", "true");
  await expect(closed).toContainText("마감");

  await day("12월 15일 화요일").click();
  await expect(day("12월 15일 화요일")).toHaveAttribute("aria-checked", "true");
  await expect(checked).toHaveCount(0);
  await expect(message).toHaveText("마감된 칸은 방향키가 건너뛰어요");
  await expect(
    slot("12월 15일 화요일 오후 2시 30분, 마감, 다른 상담"),
  ).toHaveAttribute("aria-disabled", "true");

  // 돌아와도 월요일에 골랐던 칸을 기억하지 않는다.
  await day(monday).click();
  await expect(checked).toHaveCount(0);
});

test("방향키는 마감된 칸을 건너뛰며 바로 고르고 끝에서 처음으로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/time-slot-picker");
  const { day, slot, checked, message } = picker(page);
  const open = (time: string) => slot(`${monday} ${time}, 예약 가능`);

  // 고른 칸이 없으면 처음으로 고를 수 있는 칸이 Tab을 받는다.
  await expect(open("오전 10시 30분")).toHaveAttribute("tabindex", "0");
  await expect(slot(`${monday} 오전 10시, 마감, 다른 상담`)).toHaveAttribute(
    "tabindex",
    "-1",
  );

  await open("오전 10시 30분").click();
  await page.keyboard.press("ArrowRight");
  await expectPicked(open("오전 11시"));
  await page.keyboard.press("ArrowDown");
  await expectPicked(open("오전 11시 30분"));
  await page.keyboard.press("ArrowRight");
  await expectPicked(open("오후 1시"));
  // 오후 1시 30분과 2시는 마감이라 건너뛴다.
  await page.keyboard.press("ArrowRight");
  await expectPicked(open("오후 2시 30분"));
  await expect(message).toHaveText(`${monday} 오후 2시 30분부터 3시까지`);

  await page.keyboard.press("End");
  await expectPicked(open("오후 4시 30분"));
  await page.keyboard.press("ArrowRight");
  await expectPicked(open("오전 10시 30분"));
  await page.keyboard.press("ArrowLeft");
  await expectPicked(open("오후 4시 30분"));
  await page.keyboard.press("Home");
  await expectPicked(open("오전 10시 30분"));
  await page.keyboard.press("ArrowUp");
  await expectPicked(open("오후 4시 30분"));

  // 날짜 줄도 방향키로 바로 고르고, 날짜가 바뀌면 고른 칸이 지워진다.
  await day(monday).click();
  await page.keyboard.press("ArrowRight");
  await expect(day("12월 15일 화요일")).toBeFocused();
  await expect(day("12월 15일 화요일")).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("End");
  await expect(day("12월 18일 금요일")).toBeFocused();
  await expect(day("12월 18일 금요일")).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("ArrowRight");
  await expect(day(monday)).toBeFocused();
  await expect(checked).toHaveCount(0);
});

test("1시간 상담은 이어지는 칸까지 비어 있어야 하고 함께 칠한다", async ({
  page,
}) => {
  await page.goto("/demos/time-slot-picker");
  const { day, slot, checked, message, long } = picker(page);
  const blocked = "다음 칸이 마감이라 1시간 상담을 시작할 수 없어요";

  await long.check();
  await expect(day(`${monday}, 시작 가능 4칸`)).toBeVisible();
  await expect(day("12월 18일 금요일, 시작 가능 6칸")).toBeVisible();
  await expect(message).toHaveText(
    "1시간 상담은 30분 칸 두 개가 이어서 비어 있어야 해요",
  );

  const start = slot(`${monday} 오후 2시 30분, 예약 가능`);
  await start.click();
  await expect(start).toHaveAttribute("aria-checked", "true");
  const next = slot(`${monday} 오후 3시, 예약 가능`);
  await expect(next).toHaveAttribute("data-covered", "true");
  await expect(next).toContainText("이어서");
  await expect(message).toHaveText(`${monday} 오후 2시 30분부터 3시 30분까지`);

  // 뒤 칸이 마감이거나 점심시간으로 끊기면 고를 수 없고 까닭을 이름에 담는다.
  const lunch = slot(
    `${monday} 오전 11시 30분, 이어지는 칸이 없어 1시간 상담을 시작할 수 없어요`,
  );
  await expect(lunch).toHaveAttribute("aria-disabled", "true");
  const one = slot(`${monday} 오후 1시, ${blocked}`);
  await expect(one).toHaveAttribute("aria-disabled", "true");
  await expect(one).toContainText("시작 불가");

  // aria-disabled 칸은 Playwright가 누르기를 기다리므로 force로 누른다.
  await one.click({ force: true });
  await expect(message).toHaveAttribute("data-tone", "warning");
  await expect(message).toHaveText(blocked);
  await expect(start).toHaveAttribute("aria-checked", "true");

  await slot(`${monday} 오후 4시, 마감, 다른 상담`).click({ force: true });
  await expect(message).toHaveText("오후 4시 칸은 마감이에요 (다른 상담)");

  // 방향키는 시작할 수 없는 칸도 건너뛴다.
  await start.focus();
  await page.keyboard.press("ArrowRight");
  await expectPicked(next);
  await expect(message).toHaveText(`${monday} 오후 3시부터 4시까지`);
  await page.keyboard.press("ArrowRight");
  await expectPicked(slot(`${monday} 오전 10시 30분, 예약 가능`));
  await expect(checked).toHaveCount(1);
});

test("1시간으로 바꿔 고른 칸을 시작할 수 없게 되면 지우고 까닭을 알린다", async ({
  page,
}) => {
  await page.goto("/demos/time-slot-picker");
  const { slot, checked, message, short, long } = picker(page);

  await slot(`${monday} 오후 1시, 예약 가능`).click();
  await expect(checked).toHaveCount(1);
  await long.check();
  await expect(checked).toHaveCount(0);
  await expect(message).toHaveAttribute("data-tone", "error");
  await expect(message).toHaveText(
    "다음 칸이 마감이라 1시간 상담을 시작할 수 없어요",
  );

  // 이어서 비어 있는 칸은 그대로 남는다.
  await short.check();
  await slot(`${monday} 오전 10시 30분, 예약 가능`).click();
  await long.check();
  await expect(checked).toHaveCount(1);
  await expect(message).toHaveText(
    `${monday} 오전 10시 30분부터 11시 30분까지`,
  );
});

test("확정하면 요약 카드만 보여 주고 알림 영역에 알린다", async ({ page }) => {
  await page.goto("/demos/time-slot-picker");
  const { day, slot, message, long, submit } = picker(page);

  await submit.click();
  await expect(message).toHaveAttribute("data-tone", "error");
  await expect(message).toHaveText("시작 시각을 먼저 골라 주세요");

  await long.check();
  await day("12월 18일 금요일").click();
  await slot("12월 18일 금요일 오전 10시, 예약 가능").click();
  await expect(message).toHaveText("12월 18일 금요일 오전 10시부터 11시까지");
  await submit.click();

  const heading = page.getByRole("heading", { name: "상담 신청을 받았어요" });
  await expect(heading).toBeFocused();
  const card = page.locator(".slot-done");
  const live = page.locator(".slot-live");
  await expect(card.locator("dd")).toHaveText([
    "12월 18일 금요일",
    "오전 10시부터 11시까지",
    "1시간 대량 주문 상담",
  ]);
  await expect(card).toContainText("예제라서 실제로 예약하거나");
  await expect(page.locator(".slot-card [role='radiogroup']")).toHaveCount(0);
  await expect(submit).toHaveCount(0);
  await expect(live).toHaveText(
    "상담 신청을 확정했어요. 12월 18일 금요일 오전 10시부터 11시까지",
  );

  // 다시 고르면 고른 날짜와 칸이 남아 있고 신청 버튼으로 포커스가 돌아온다.
  await page.getByRole("button", { name: "다시 고르기" }).click();
  await expect(submit).toBeFocused();
  await expect(slot("12월 18일 금요일 오전 10시, 예약 가능")).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(live).toHaveText("");
});

test("320px에서는 칸을 두 열로 놓고 메시지가 바뀌어도 버튼이 밀리지 않는다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/demos/time-slot-picker");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const { day, slot, message, submit } = picker(page);

  const first = await slot(`${monday} 오후 1시, 예약 가능`).boundingBox();
  const second = await slot(
    `${monday} 오후 1시 30분, 마감, 다른 상담`,
  ).boundingBox();
  const third = await slot(`${monday} 오후 2시, 마감, 다른 상담`).boundingBox();
  expect(first && second && third).toBeTruthy();
  expect(Math.abs(first!.y - second!.y)).toBeLessThanOrEqual(1);
  expect(third!.y).toBeGreaterThan(first!.y + first!.height);
  expect(Math.abs(third!.x - first!.x)).toBeLessThanOrEqual(1);
  expect(first!.height).toBeGreaterThanOrEqual(44);
  expect(first!.width).toBeGreaterThanOrEqual(44);

  const monBox = await day(monday).boundingBox();
  expect(monBox!.width).toBeGreaterThanOrEqual(44);
  expect(monBox!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );

  // 도움말 한 줄에서 두 줄짜리 요약으로 바뀌어도 신청 버튼 자리는 같다.
  // 누를 때 화면이 스크롤될 수 있어 카드 위쪽에서 잰 거리로 비교한다.
  const offset = () =>
    submit.evaluate((node) => {
      const card = node.closest(".slot-card");
      if (!card) throw new Error("예약 카드를 찾을 수 없습니다.");
      const top = card.getBoundingClientRect().top;
      return node.getBoundingClientRect().top - top;
    });
  const before = await offset();
  await slot(`${monday} 오후 2시 30분, 예약 가능`).click();
  await expect(message).toHaveAttribute("data-tone", "selected");
  expect(Math.abs((await offset()) - before)).toBeLessThanOrEqual(1);
});
