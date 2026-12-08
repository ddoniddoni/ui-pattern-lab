import { expect, test, type Locator, type Page } from "@playwright/test";

function parts(page: Page) {
  const nav = page.getByRole("navigation", { name: "이용 안내 목차" });
  return {
    nav,
    doc: page.getByRole("region", { name: "이용 안내 본문" }),
    current: nav.locator('[aria-current="location"]'),
    toggle: nav.getByRole("button", { name: /^목차/ }),
  };
}

// 제목이 스크롤 영역 위쪽에서 gap만큼 떨어지도록 바로 스크롤한다.
async function placeHeading(doc: Locator, id: string, gap: number) {
  await doc.evaluate(
    (element, [target, offset]) => {
      const heading = element.querySelector<HTMLElement>(`#${target}`);
      element.scrollTo(0, (heading?.offsetTop ?? 0) - offset);
    },
    [id, gap] as const,
  );
}

// 제목이 스크롤 영역 위쪽에서 얼마나 떨어져 있는지 잰다.
function headingTop(heading: Locator) {
  return heading.evaluate((element) => {
    const root = element.closest(".toc-doc");
    const rootTop = root?.getBoundingClientRect().top ?? 0;
    return element.getBoundingClientRect().top - rootTop;
  });
}

// 두 번 연달아 잰 스크롤 위치가 같으면 부드러운 스크롤이 끝난 것으로 본다.
async function waitForScrollEnd(doc: Locator) {
  let last = -1;
  await expect
    .poll(async () => {
      const top = await doc.evaluate((element) => element.scrollTop);
      const still = top === last;
      last = top;
      return still;
    })
    .toBe(true);
}

test("스크롤하면 기준선을 지난 마지막 절을 표시하고 문서 끝에서는 마지막 절을 고른다", async ({
  page,
}) => {
  await page.goto("/demos/table-of-contents");
  const { nav, doc, current, toggle } = parts(page);
  const progress = page.locator(".toc-progress");
  await expect(progress).toHaveAttribute("aria-hidden", "true");
  await expect(current).toHaveText("체크인과 체크아웃");
  await expect(current).toHaveCount(1);
  // 넓은 영역에서는 목차를 문서 옆에 펼쳐 두고 접는 버튼을 숨긴다.
  await expect(toggle).toBeHidden();
  await expect(nav.getByRole("link", { name: "환불 규정" })).toBeVisible();

  // 기준선(영역 높이의 25%)보다 아래에 있으면 아직 앞 절을 읽는 중이다.
  await placeHeading(doc, "stay-meal", 140);
  await expect(current).toHaveText("조용한 시간");
  await placeHeading(doc, "stay-meal", 30);
  await expect(current).toHaveText("식사");
  await placeHeading(doc, "stay-breakfast", 30);
  await expect(current).toHaveText("아침 식사");

  await doc.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect(current).toHaveText("환불 규정");
  await expect(progress).toHaveAttribute("style", /--toc-read: 1/);

  await doc.evaluate((element) => element.scrollTo(0, 0));
  await expect(current).toHaveText("체크인과 체크아웃");
});

test("목차를 누르면 그 절로 이동해 제목에 포커스를 두고 해시를 바꾼다", async ({
  page,
}) => {
  await page.goto("/demos/table-of-contents?theme=light");
  const { nav, doc, current } = parts(page);

  // 저녁 바비큐부터는 문서 끝에 가까워 위쪽까지 올라오지 않으므로 아침 식사로 잰다.
  await nav.getByRole("link", { name: "아침 식사" }).click();
  const breakfast = page.getByRole("heading", { name: "아침 식사" });
  await expect(breakfast).toBeFocused();
  await expect(current).toHaveText("아침 식사");
  await expect(page).toHaveURL(/\?theme=light#stay-breakfast$/);
  await expect.poll(() => headingTop(breakfast)).toBeLessThan(40);

  // 문서 끝에 가까운 절을 골라도 직접 스크롤하기 전까지는 고른 절을 표시한다.
  await nav.getByRole("link", { name: "주변 산책" }).click();
  const walk = page.getByRole("heading", { name: "주변 산책" });
  await expect(walk).toBeFocused();
  await expect(page).toHaveURL(/#stay-walk$/);
  await waitForScrollEnd(doc);
  await expect(current).toHaveText("주변 산책");

  await doc.hover();
  await page.mouse.wheel(0, -400);
  await expect(current).not.toHaveText("주변 산책");

  // 키보드로 링크를 눌러도 같은 동작을 한다.
  await nav.getByRole("link", { name: "환불 규정" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "환불 규정" })).toBeFocused();
  await expect(current).toHaveText("환불 규정");
  await expect(page).toHaveURL(/#stay-refund$/);
});

test("해시와 함께 열면 그 절에서 시작하고 상세 페이지에서는 해시를 바꾸지 않는다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/table-of-contents#stay-meal");
  const { nav, current } = parts(page);
  await expect(current).toHaveText("식사");
  const meal = page.getByRole("heading", { name: "식사", exact: true });
  expect(await headingTop(meal)).toBeLessThan(40);

  // 상세 페이지의 데모 폭이 좁으면 목차가 접혀 있으므로 먼저 펼친다.
  await page.goto("/patterns/table-of-contents");
  const { toggle } = parts(page);
  await expect(nav).toBeVisible();
  if (await toggle.isVisible()) await toggle.click();
  await nav.getByRole("link", { name: "객실", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "객실", exact: true }),
  ).toBeFocused();
  await expect(current).toHaveText("객실");
  expect(new URL(page.url()).hash).toBe("");
});

test("좁은 화면에서는 위쪽의 목차 버튼으로 목록을 펼치고 접는다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/demos/table-of-contents");
  const { nav, toggle } = parts(page);
  const room = nav.getByRole("link", { name: "객실", exact: true });

  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleName(
    "목차, 지금 읽는 절 체크인과 체크아웃",
  );
  await expect(room).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(room).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await nav.getByRole("link", { name: "환불 규정" }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("heading", { name: "환불 규정" })).toBeFocused();
  await expect(toggle).toHaveAccessibleName("목차, 지금 읽는 절 환불 규정");

  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 720 });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  }
});
