import { expect, test, type Locator, type Page } from "@playwright/test";

const max = 5;

async function starBox(rating: Locator) {
  await rating.scrollIntoViewIfNeeded();
  const box = await rating.boundingBox();
  if (!box) throw new Error("별점을 찾을 수 없습니다.");
  return {
    /** star번째 별의 왼쪽 절반이나 오른쪽 절반 가운데의 가로 좌표 */
    x: (star: number, half: "left" | "right") =>
      box.x + (box.width * (star - (half === "left" ? 0.75 : 0.25))) / max,
    midY: box.y + box.height / 2,
    below: box.y + box.height + 120,
  };
}

function field(page: Page) {
  const rating = page.getByRole("slider", { name: "별점" });
  const score = page.locator(".star-rating-field .star-rating-score");
  return {
    rating,
    score,
    number: score.locator("b"),
    message: page.locator(".star-rating-message"),
  };
}

test("별의 왼쪽 절반을 누르면 반 개, 오른쪽 절반을 누르면 한 개를 채운다", async ({
  page,
}) => {
  await page.goto("/demos/star-rating");
  const { rating, score, number } = field(page);
  await expect(rating).toHaveAttribute("aria-valuenow", "0");
  await expect(rating).toHaveAttribute(
    "aria-valuetext",
    "아직 고르지 않았어요",
  );
  await expect(score).toHaveText("아직 고르지 않았어요");
  const { x, midY } = await starBox(rating);

  await page.mouse.click(x(3, "left"), midY);
  await expect(rating).toBeFocused();
  await expect(rating).toHaveAttribute("aria-valuenow", "2.5");
  await expect(rating).toHaveAttribute(
    "aria-valuetext",
    "5점 중 2.5점, 괜찮았어요",
  );

  await page.mouse.click(x(4, "left"), midY);
  await expect(rating).toHaveAttribute(
    "aria-valuetext",
    "5점 중 3.5점, 좋았어요",
  );
  await expect(number).toHaveText("3.5");
  await expect(score).toContainText("좋았어요");

  await page.mouse.click(x(5, "right"), midY);
  await expect(rating).toHaveAttribute(
    "aria-valuetext",
    "5점 중 5점, 다시 오고 싶어요",
  );

  await page.mouse.click(x(1, "left"), midY);
  await expect(rating).toHaveAttribute(
    "aria-valuetext",
    "5점 중 0.5점, 아쉬웠어요",
  );
});

test("마우스를 올리면 미리 보여 주고 벗어나면 확정한 점수로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/star-rating");
  const { rating, score, number } = field(page);
  const { x, midY, below } = await starBox(rating);

  await page.mouse.click(x(3, "right"), midY);
  await expect(rating).toHaveAttribute("aria-valuenow", "3");

  await page.mouse.move(x(5, "left"), midY);
  await expect(score).toHaveAttribute("data-preview", "true");
  await expect(number).toHaveText("4.5");
  await expect(score).toContainText("다시 오고 싶어요");
  // 미리보기는 화면에만 보이고 화면 읽기 도구에는 확정한 값만 알린다.
  await expect(rating).toHaveAttribute("aria-valuenow", "3");

  await page.mouse.move(x(5, "left"), below);
  await expect(score).not.toHaveAttribute("data-preview");
  await expect(number).toHaveText("3");
  await expect(score).toContainText("괜찮았어요");

  // 누른 채 끌다가 놓으면 놓은 자리로 정하고, Escape를 누르면 취소한다.
  await page.mouse.move(x(1, "right"), midY);
  await page.mouse.down();
  await page.mouse.move(x(4, "right"), midY, { steps: 5 });
  await expect(number).toHaveText("4");
  await page.mouse.up();
  await expect(rating).toHaveAttribute("aria-valuenow", "4");

  await page.mouse.down();
  await page.mouse.move(x(2, "left"), midY, { steps: 4 });
  await expect(number).toHaveText("1.5");
  await page.keyboard.press("Escape");
  await page.mouse.move(x(2, "left"), below);
  await page.mouse.up();
  await expect(rating).toHaveAttribute("aria-valuenow", "4");
  await expect(number).toHaveText("4");
});

test("방향키는 반 개씩, Page 키는 한 개씩, Home과 End는 끝으로 옮긴다", async ({
  page,
}) => {
  await page.goto("/demos/star-rating");
  const { rating } = field(page);
  await expect(rating).toHaveAccessibleDescription(
    "별의 왼쪽 절반을 누르면 반 개예요. 방향키로도 고를 수 있어요.",
  );
  await rating.focus();
  await rating.press("ArrowLeft");
  await expect(rating).toHaveAttribute("aria-valuenow", "0");
  await rating.press("ArrowRight");
  await expect(rating).toHaveAttribute("aria-valuenow", "0.5");
  await rating.press("ArrowUp");
  await rating.press("PageUp");
  await expect(rating).toHaveAttribute(
    "aria-valuetext",
    "5점 중 2점, 그저 그랬어요",
  );
  await rating.press("End");
  await expect(rating).toHaveAttribute("aria-valuenow", "5");
  await rating.press("ArrowRight");
  await expect(rating).toHaveAttribute("aria-valuenow", "5");
  await rating.press("ArrowLeft");
  await rating.press("ArrowDown");
  await expect(rating).toHaveAttribute(
    "aria-valuetext",
    "5점 중 4점, 좋았어요",
  );
  await rating.press("PageDown");
  await expect(rating).toHaveAttribute("aria-valuenow", "3");
  await rating.press("Home");
  await expect(rating).toHaveAttribute("aria-valuenow", "0.5");
  // 한 번 고른 뒤에는 고르지 않은 상태로 돌아가지 않는다.
  await rating.press("ArrowLeft");
  await expect(rating).toHaveAttribute("aria-valuenow", "0.5");
});

test("별점 없이 남기면 막고, 남긴 후기는 읽기 전용 별점으로 목록에 더한다", async ({
  page,
}) => {
  await page.goto("/demos/star-rating");
  const { rating, message } = field(page);
  const average = page.getByRole("img", { name: /^평균 별점/ });
  await expect(average).toHaveAccessibleName("평균 별점: 5점 중 4.3점");
  await expect(page.getByText("후기 5개의 평균")).toBeVisible();
  const reviews = page.locator(".rating-list li");
  await expect(reviews).toHaveCount(5);

  // 읽기 전용 별점은 포커스를 받지 않고 눌러도 점수가 바뀌지 않는다.
  const first = page.getByRole("img", { name: /^새벽산책 님의 별점/ });
  await expect(first).toHaveAccessibleName("새벽산책 님의 별점: 5점 중 5점");
  await expect(first).not.toHaveAttribute("tabindex");
  await first.click({ position: { x: 4, y: 8 } });
  await expect(first).toHaveAccessibleName("새벽산책 님의 별점: 5점 중 5점");
  await expect(page.getByRole("slider")).toHaveCount(1);

  await page.getByRole("button", { name: "후기 남기기" }).click();
  await expect(message).toHaveText("별점을 골라 주세요.");
  await expect(rating).toBeFocused();
  await expect(rating).toHaveAttribute("aria-invalid", "true");

  for (let step = 0; step < 7; step++) await rating.press("ArrowRight");
  await expect(rating).toHaveAttribute("aria-valuenow", "3.5");
  await expect(message).toHaveText(
    "별의 왼쪽 절반을 누르면 반 개예요. 방향키로도 고를 수 있어요.",
  );
  await page
    .getByLabel("남기고 싶은 말 (선택)")
    .fill("계곡 물소리가 좋았어요.");
  await page.getByRole("button", { name: "후기 남기기" }).click();

  const done = page.locator(".rating-done");
  await expect(done).toBeFocused();
  await expect(done).toContainText("후기를 남겼어요.");
  await expect(done).toContainText("예제라서 후기를 실제로 올리지 않아요.");
  await expect(
    page.getByRole("img", { name: "내 별점: 5점 중 3.5점, 좋았어요" }),
  ).toBeVisible();
  await expect(page.getByRole("slider")).toHaveCount(0);
  await expect(reviews).toHaveCount(6);
  await expect(reviews.first()).toContainText("방금 남긴 후기");
  await expect(reviews.first()).toContainText("계곡 물소리가 좋았어요.");
  await expect(average).toHaveAccessibleName("평균 별점: 5점 중 4.2점");

  await page.getByRole("button", { name: "처음부터 다시" }).click();
  await expect(rating).toBeFocused();
  await expect(rating).toHaveAttribute("aria-valuenow", "0");
  await expect(reviews).toHaveCount(5);
});

test.describe("터치", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 520 } });

  test("누른 채 좌우로 움직이다 손을 떼면 정하고 세로로 밀면 스크롤만 한다", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "CDP 터치 입력은 Chromium에서만 지원한다.",
    );
    await page.goto("/demos/star-rating");
    const { rating, number } = field(page);
    const { x, midY } = await starBox(rating);
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      px: number,
      py: number,
    ) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: px, y: py }],
      });

    await page.touchscreen.tap(x(2, "right"), midY);
    await expect(rating).toHaveAttribute("aria-valuenow", "2");

    const from = x(1, "right");
    const to = x(4, "left");
    await touch("touchStart", from, midY);
    for (let step = 1; step <= 8; step++)
      await touch("touchMove", from + ((to - from) * step) / 8, midY + step);
    await expect(number).toHaveText("3.5");
    await expect(rating).toHaveAttribute("aria-valuenow", "2");
    await touch("touchEnd", 0, 0);
    await expect(rating).toHaveAttribute("aria-valuenow", "3.5");

    const scrollBefore = await page.evaluate(() => scrollY);
    await touch("touchStart", x(5, "right"), midY);
    for (let step = 1; step <= 8; step++)
      await touch("touchMove", x(5, "right"), midY - step * 18);
    await touch("touchEnd", 0, 0);
    await expect(rating).toHaveAttribute("aria-valuenow", "3.5");
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(scrollBefore);
  });
});
