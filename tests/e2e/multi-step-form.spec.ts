import { expect, test, type Page } from "@playwright/test";

function heading(page: Page, text: string) {
  return page.getByRole("heading", { name: new RegExp(`${text}$`) });
}

const next = (page: Page) =>
  page.getByRole("button", { name: "다음", exact: true });
const back = (page: Page) =>
  page.getByRole("button", { name: "이전", exact: true });
const children = (page: Page) => page.getByLabel("어린이", { exact: true });
const radio = (page: Page, name: string) =>
  page.getByRole("radio", { name: new RegExp(`^${name}`) });

// 다음 버튼이 폼 위쪽에서 얼마나 떨어져 있는지와 가로 위치를 잰다.
function nextPlace(page: Page) {
  return page.locator(".msf").evaluate((form) => {
    const button = form.querySelector(".msf-next")!.getBoundingClientRect();
    const top = form.getBoundingClientRect().top;
    return { y: button.top - top, x: button.left, width: button.width };
  });
}

function expectSamePlace(
  actual: { y: number; x: number; width: number },
  start: { y: number; x: number; width: number },
) {
  expect(Math.abs(actual.y - start.y)).toBeLessThan(1);
  expect(Math.abs(actual.x - start.x)).toBeLessThan(1);
  expect(Math.abs(actual.width - start.width)).toBeLessThan(1);
}

async function passDates(page: Page) {
  await page.getByLabel("체크인 날짜").fill("2026-12-19");
  await page.getByLabel("숙박 일수").selectOption("2");
  await children(page).selectOption("1");
  await next(page).click();
  await expect(heading(page, "2단계 객실")).toBeFocused();
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/multi-step-form");
});

test("다음은 지금 단계만 검사하고 막히면 첫 오류 칸으로 포커스를 옮긴다", async ({
  page,
}) => {
  const date = page.getByLabel("체크인 날짜");
  await expect(heading(page, "4단계 중 1단계 날짜와 인원")).toBeVisible();
  await expect(back(page)).toHaveCount(0);

  await page.getByLabel("어른", { exact: true }).selectOption("5");
  await children(page).selectOption("2");
  await next(page).click();
  await expect(date).toBeFocused();
  await expect(date).toHaveAttribute("aria-invalid", "true");
  await expect(date).toHaveAccessibleDescription("체크인 날짜를 골라 주세요.");
  await expect(children(page)).toHaveAccessibleDescription(
    "모두 6명까지 예약할 수 있어요.",
  );
  await expect(heading(page, "1단계 날짜와 인원")).toBeVisible();

  // 12월 23일부터 2박이면 만실인 24일 밤이 들어간다.
  await date.fill("2026-12-23");
  await expect(date).not.toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("숙박 일수").selectOption("2");
  await next(page).click();
  await expect(date).toBeFocused();
  await expect(date).toHaveAccessibleDescription(
    "12월 24일 밤은 객실이 모두 찼어요.",
  );

  // 날짜를 고치면 남은 오류인 인원 칸으로 간다.
  await date.fill("2026-12-19");
  await expect(page.getByLabel("숙박 일수")).toHaveAccessibleDescription(
    "체크아웃 12월 21일(월) 오전 11시",
  );
  await next(page).click();
  await expect(children(page)).toBeFocused();
  await page.getByLabel("어른", { exact: true }).selectOption("2");
  await children(page).selectOption("1");
  await expect(children(page)).toHaveAccessibleDescription(
    "어린이는 13세 미만이에요.",
  );
  await next(page).click();
  await expect(heading(page, "4단계 중 2단계 객실")).toBeFocused();

  // 아무것도 고르지 않았으면 첫 객실로, 고른 객실이 있으면 그 객실로 간다.
  await next(page).click();
  await expect(radio(page, "숲속 별채")).toBeFocused();
  await expect(radio(page, "숲속 별채")).toHaveAccessibleDescription(
    "객실을 골라 주세요.",
  );
  await radio(page, "계곡 다락방").check();
  await expect(radio(page, "계곡 다락방")).toHaveAccessibleDescription(
    "3명이 묵을 객실을 골라 주세요.",
  );
  await next(page).click();
  await expect(radio(page, "계곡 다락방")).toBeFocused();
  await expect(radio(page, "계곡 다락방")).toHaveAccessibleDescription(
    "계곡 다락방은 2명까지 묵어요.",
  );
});

test("이전은 검사 없이 돌아가 값을 지키고 단계 목록은 가 본 단계까지만 열린다", async ({
  page,
}) => {
  const list = page.getByRole("list", { name: "산장 예약 신청 단계" });
  await expect(
    list.getByRole("button", { name: "1단계 날짜와 인원, 현재 단계" }),
  ).toHaveAttribute("aria-current", "step");
  await expect(
    list.getByRole("button", { name: "2단계 객실, 아직 갈 수 없음" }),
  ).toBeDisabled();
  await expect(
    list.getByRole("button", { name: "4단계 확인, 아직 갈 수 없음" }),
  ).toBeDisabled();

  await passDates(page);
  await radio(page, "숲속 별채").check();
  await next(page).click();
  await expect(heading(page, "3단계 예약자 정보")).toBeFocused();
  // 비어 있는 칸이 있어도 이전은 검사하지 않는다.
  await page.getByLabel("예약자 이름").fill("김산들");
  await back(page).click();
  await expect(heading(page, "2단계 객실")).toBeFocused();
  await expect(radio(page, "숲속 별채")).toBeChecked();
  await back(page).click();
  await expect(heading(page, "1단계 날짜와 인원")).toBeFocused();
  await expect(page.getByLabel("체크인 날짜")).toHaveValue("2026-12-19");
  await expect(page.getByLabel("숙박 일수")).toHaveValue("2");
  await expect(children(page)).toHaveValue("1");

  await expect(
    list.getByRole("button", { name: "2단계 객실, 완료" }),
  ).toBeEnabled();
  await expect(
    list.getByRole("button", { name: "4단계 확인, 아직 갈 수 없음" }),
  ).toBeDisabled();
  await list
    .getByRole("button", { name: "3단계 예약자 정보, 입력하던 단계" })
    .click();
  await expect(heading(page, "3단계 예약자 정보")).toBeFocused();
  await expect(page.getByLabel("예약자 이름")).toHaveValue("김산들");
  await expect(
    list.getByRole("button", { name: "3단계 예약자 정보, 현재 단계" }),
  ).toHaveAttribute("aria-current", "step");
});

test("단계가 바뀌어도 다음 버튼은 같은 자리에 있다", async ({ page }) => {
  await expect(heading(page, "1단계 날짜와 인원")).toBeVisible();
  const start = await nextPlace(page);

  await passDates(page);
  expectSamePlace(await nextPlace(page), start);
  await radio(page, "숲속 별채").check();
  await next(page).click();
  await expect(heading(page, "3단계 예약자 정보")).toBeFocused();
  expectSamePlace(await nextPlace(page), start);
  await page.getByLabel("예약자 이름").fill("김산들");
  await page.getByLabel("휴대폰 번호").fill("01012345678");
  await next(page).click();
  await expect(heading(page, "4단계 확인")).toBeFocused();
  expectSamePlace(await nextPlace(page), start);
});

test("확인 단계에서 고친 뒤 바로 돌아오고 신청하면 완료 화면만 보여 준다", async ({
  page,
}) => {
  const review = page.locator(".msf-review");
  const total = page.locator(".msf-total");
  const toReview = page.getByRole("button", { name: "확인 단계로" });

  await passDates(page);
  await radio(page, "숲속 별채").check();
  await next(page).click();
  await page.getByLabel("예약자 이름").fill("김산들");
  const phone = page.getByLabel("휴대폰 번호");
  await phone.fill("02-123-4567");
  await next(page).click();
  await expect(phone).toBeFocused();
  await expect(phone).toHaveAccessibleDescription(
    "01로 시작하는 번호를 입력해 주세요.",
  );
  await phone.fill("010-1234-5678");
  await phone.press("Enter");
  await expect(heading(page, "4단계 확인")).toBeFocused();
  await expect(review).toContainText(
    "12월 19일(토)부터 2박, 어른 2명 어린이 1명",
  );
  await expect(review).toContainText("숲속 별채, 조식 없음");
  await expect(review).toContainText("김산들, 010-1234-5678");
  await expect(total).toContainText("360,000원");

  await page.getByRole("button", { name: "객실 고치기" }).click();
  await expect(heading(page, "2단계 객실")).toBeFocused();
  await page.getByRole("checkbox", { name: /조식 추가/ }).check();
  await toReview.click();
  await expect(heading(page, "4단계 확인")).toBeFocused();
  await expect(review).toContainText("숲속 별채, 조식 포함");
  // 객실 360,000원과 조식 3명 2박 90,000원
  await expect(total).toContainText("450,000원");

  // 인원을 늘리면 확인 단계로 가는 길에 객실 정원 검사에 걸린다.
  await page.getByRole("button", { name: "날짜와 인원 고치기" }).click();
  await expect(heading(page, "1단계 날짜와 인원")).toBeFocused();
  await page.getByLabel("어른", { exact: true }).selectOption("4");
  await toReview.click();
  await expect(heading(page, "2단계 객실")).toBeVisible();
  await expect(radio(page, "숲속 별채")).toBeFocused();
  await expect(radio(page, "숲속 별채")).toHaveAccessibleDescription(
    "숲속 별채는 4명까지 묵어요.",
  );
  await radio(page, "산마루 큰방").check();
  await toReview.click();
  await expect(heading(page, "4단계 확인")).toBeFocused();
  await expect(review).toContainText("어른 4명 어린이 1명");
  await expect(review).toContainText("산마루 큰방, 조식 포함");
  // 객실 480,000원과 조식 5명 2박 150,000원
  await expect(total).toContainText("630,000원");

  await page.getByRole("button", { name: "예약 신청하기" }).click();
  const done = page.locator(".msf-done");
  await expect(done).toBeFocused();
  await expect(done).toContainText("김산들님, 예약 신청을 받았어요.");
  await expect(done).toContainText("630,000원");
  await expect(done).toContainText("예제라서 실제로 결제하거나 메일을");
  await expect(page.locator(".msf")).toHaveCount(0);

  await page.getByRole("button", { name: "처음부터 다시" }).click();
  await expect(
    page.getByRole("heading", { name: "예약 신청", exact: true }),
  ).toBeFocused();
  await expect(heading(page, "1단계 날짜와 인원")).toBeVisible();
  await expect(page.getByLabel("체크인 날짜")).toHaveValue("");
  await expect(
    page.getByRole("button", { name: "2단계 객실, 아직 갈 수 없음" }),
  ).toBeDisabled();
});

test("320px 화면에서 가로로 넘치지 않고 버튼은 44px 이상이다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(heading(page, "1단계 날짜와 인원")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  for (const button of [
    next(page),
    page.getByRole("button", { name: "1단계 날짜와 인원, 현재 단계" }),
  ]) {
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});
