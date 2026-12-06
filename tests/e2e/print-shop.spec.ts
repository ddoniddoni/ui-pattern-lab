import { test, expect } from "@playwright/test";

test("화면 밖 인쇄소 썸네일을 불러오는 동안에도 검색창을 쓸 수 있다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "패턴 검색" });
  await expect(search).toBeEnabled();
  await expect(page.locator(".thumbnail > *").first()).toBeVisible();

  const scripts = Promise.withResolvers<void>();
  await page.route("**/_next/static/**", async (route) => {
    if (route.request().resourceType() === "script") await scripts.promise;
    await route.continue();
  });
  try {
    const loading = page.waitForRequest(
      (request) => request.resourceType() === "script",
    );
    await page
      .getByRole("link", { name: "수량 조절기", exact: true })
      .scrollIntoViewIfNeeded();
    await loading;
    await page.keyboard.press("/");
    await expect(search).toBeFocused();
    await search.fill("인쇄소");
    await expect(search).toHaveValue("인쇄소");
  } finally {
    scripts.resolve();
  }
  await expect(
    page.getByRole("link", { name: "진행 막대", exact: true }),
  ).toBeVisible();
});

test("여러 부록과 한 가지 제본 방식을 키보드로 고르고 따로 초기화한다", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "체크박스와 라디오 그룹" }).click();
  const all = page.getByRole("checkbox", { name: "전체 선택" });
  await expect(all).toBeChecked({ indeterminate: true });
  await page.getByRole("checkbox", { name: "책갈피" }).press("Space");
  await expect(page.getByText("인쇄물 2종을 함께 넣습니다.")).toBeVisible();
  await all.press("Space");
  await expect(all).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "접지 지도" })).toBeChecked();
  await all.press("Space");
  await expect(page.getByText("책만 포장합니다.")).toBeVisible();
  const first = page.getByRole("radio", { name: "중철 제본" });
  await first.press("ArrowDown");
  const next = page.getByRole("radio", { name: "무선 제본" });
  await expect(next).toBeChecked();
  await expect(first).not.toBeChecked();
  await expect(page.getByText(/책등을 풀로/)).toBeVisible();
  await page
    .getByRole("region", { name: "체크박스 그룹", exact: true })
    .getByRole("button", { name: "초기화" })
    .click();
  await expect(all).toBeChecked({ indeterminate: true });
  await expect(next).toBeChecked();
});

test("인쇄소 검색에서 스위치를 저장하고 재단선을 켜고 끈다", async ({
  page,
}) => {
  await page.goto("/?q=인쇄소");
  const card = page
    .getByRole("article")
    .filter({ has: page.getByRole("link", { name: "스위치", exact: true }) });
  await card.getByRole("button", { name: "스위치 즐겨찾기" }).click();
  await page.getByRole("link", { name: "즐겨찾기", exact: true }).click();
  await page.getByRole("link", { name: "스위치", exact: true }).click();
  const marks = page.getByRole("switch", { name: "재단선 표시", exact: true });
  await expect(marks).toBeChecked();
  await marks.press("Space");
  await expect(marks).not.toBeChecked();
  await expect(marks).toContainText("꺼짐");
  await marks.press("Enter");
  await expect(marks).toBeChecked();
});

test("제목 크기의 양 끝과 한 단계 조절을 실제 글자에 반영한다", async ({
  page,
}) => {
  await page.goto("/demos/slider");
  const slider = page.getByRole("slider", { name: "글자 크기" });
  const sample = page.getByText("골목 산책", { exact: true });
  await slider.press("End");
  await expect(sample).toHaveCSS("font-size", "40px");
  await slider.press("Home");
  await expect(sample).toHaveCSS("font-size", "16px");
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", "17px");
  await expect(sample).toHaveCSS("font-size", "17px");
});

test("부수의 경계를 지키고 잘못된 수량을 계산에서 제외한다", async ({
  page,
}) => {
  await page.goto("/demos/number-stepper");
  const copies = page.getByRole("spinbutton", { name: "인쇄 부수" });
  const less = page.getByRole("button", { name: "인쇄 부수 줄이기" });
  const more = page.getByRole("button", { name: "인쇄 부수 늘리기" });
  await copies.fill("1");
  await expect(less).toBeDisabled();
  await more.click();
  await expect(copies).toHaveValue("2");
  await expect(page.getByRole("status")).toHaveText("필요한 종이 16장");
  for (const invalid of ["", "0", "2.5", "21"]) {
    await copies.fill(invalid);
    await expect(copies).toHaveValue(invalid);
    await expect(copies).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("status")).toHaveText(
      "인쇄 부수를 확인하세요.",
    );
    await expect(more).toBeDisabled();
  }
  await copies.fill("20");
  await expect(more).toBeDisabled();
  await less.click();
  await expect(copies).toHaveValue("19");
  await expect(page.getByRole("status")).toHaveText("필요한 종이 152장");
});

test("인쇄를 멈추고 이어서 완료한 뒤 다시 시작하고 초기화한다", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/patterns/progress-bar");
  const progress = page.getByRole("progressbar", { name: "인쇄 진행률" });
  const start = page.getByRole("button", { name: "인쇄 시작" });
  await start.click();
  await page.clock.runFor(1600);
  await page.getByRole("button", { name: "일시정지" }).click();
  const paused = Number(await progress.getAttribute("value"));
  expect(paused).toBeGreaterThan(0);
  expect(paused).toBeLessThan(12);
  await page.clock.runFor(7000);
  await expect(progress).toHaveAttribute("value", String(paused));
  await page.getByRole("button", { name: "이어서 인쇄" }).click();
  await page.clock.runFor(6500);
  await expect(progress).toHaveAttribute("value", "12");
  await expect(page.getByText("인쇄 완료", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "다시 인쇄" }).click();
  await expect(page.getByRole("button", { name: "일시정지" })).toBeVisible();
  await page.getByRole("button", { name: "초기화" }).click();
  await page.clock.runFor(1000);
  await expect(progress).toHaveAttribute("value", "0");
  await expect(start).toBeVisible();
});
