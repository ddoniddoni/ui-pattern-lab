import { expect, test, type Page } from "@playwright/test";

const min = 60_000;
const max = 260_000;

async function railBox(page: Page) {
  const rail = page.locator(".range-rail");
  await rail.scrollIntoViewIfNeeded();
  const box = await rail.boundingBox();
  if (!box) throw new Error("범위 슬라이더 막대를 찾을 수 없습니다.");
  return {
    /** 가격이 막대 위에서 놓이는 가로 좌표 */
    x: (price: number) => box.x + ((price - min) / (max - min)) * box.width,
    midY: box.y + box.height / 2,
  };
}

function field(page: Page) {
  return {
    low: page.getByRole("slider", { name: "최소 가격" }),
    high: page.getByRole("slider", { name: "최대 가격" }),
    lowInput: page.getByRole("textbox", { name: "최소 가격" }),
    highInput: page.getByRole("textbox", { name: "최대 가격" }),
    output: page.locator(".range-output"),
    message: page.locator(".range-message"),
    count: page.locator(".range-count"),
    rooms: page.locator(".range-rooms li"),
    bars: page.locator(".range-bars span[data-in]"),
  };
}

test("손잡이를 끌면 범위와 객실 수가 바뀌고, 같은 거리에서는 끄는 방향으로 고른다", async ({
  page,
}) => {
  await page.goto("/demos/range-slider");
  const { low, high, lowInput, output, count, rooms, bars } = field(page);
  await expect(page.getByRole("group", { name: "1박 가격" })).toBeVisible();
  await expect(low).toHaveAttribute("aria-valuenow", "100000");
  await expect(low).toHaveAttribute("aria-valuetext", "1박 최소 100,000원");
  await expect(high).toHaveAttribute("aria-valuetext", "1박 최대 200,000원");
  // 각 손잡이가 갈 수 있는 끝은 다른 손잡이에서 최소 간격만큼 떨어진 자리다.
  await expect(low).toHaveAttribute("aria-valuemax", "180000");
  await expect(high).toHaveAttribute("aria-valuemin", "120000");
  await expect(count).toHaveText("객실 12곳 중 6곳이 맞아요");
  await expect(rooms).toHaveCount(6);
  await expect(bars).toHaveCount(5);
  await expect(page.getByText("실제로 예약하지 않아요")).toBeVisible();

  const { x, midY } = await railBox(page);
  await page.mouse.move(x(100_000), midY);
  await page.mouse.down();
  await expect(low).toBeFocused();
  await page.mouse.move(x(150_000), midY, { steps: 6 });
  await page.mouse.up();
  await expect(low).toHaveAttribute("aria-valuenow", "150000");
  await expect(high).toHaveAttribute("aria-valuenow", "200000");
  await expect(output).toHaveText("150,000원 ~ 200,000원");
  await expect(lowInput).toHaveValue("150,000");
  await expect(count).toHaveText("객실 12곳 중 3곳이 맞아요");
  await expect(rooms).toHaveText([
    /숲속 별채 소나무\s*156,000원/,
    /숲속 별채 자작나무\s*164,000원/,
    /장작 난로 별채\s*188,000원/,
  ]);

  // 끄는 중에 Escape를 누르면 누르기 전 자리로 돌아간다.
  await page.mouse.move(x(200_000), midY);
  await page.mouse.down();
  await page.mouse.move(x(240_000), midY, { steps: 4 });
  await expect(high).toHaveAttribute("aria-valuenow", "240000");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(high).toHaveAttribute("aria-valuenow", "200000");

  // 두 손잡이의 한가운데를 누르고 왼쪽으로 끌면 최소 손잡이를 옮긴다.
  await page.mouse.move(x(175_000), midY);
  await page.mouse.down();
  await page.mouse.move(x(160_000), midY, { steps: 5 });
  await page.mouse.up();
  await expect(low).toBeFocused();
  await expect(low).toHaveAttribute("aria-valuenow", "160000");
  await expect(high).toHaveAttribute("aria-valuenow", "200000");

  // 오른쪽으로 끌면 최대 손잡이를 옮긴다.
  await page.mouse.move(x(180_000), midY);
  await page.mouse.down();
  await page.mouse.move(x(230_000), midY, { steps: 5 });
  await page.mouse.up();
  await expect(high).toBeFocused();
  await expect(low).toHaveAttribute("aria-valuenow", "160000");
  await expect(high).toHaveAttribute("aria-valuenow", "230000");
});

test("빈 곳을 누르면 가까운 손잡이가 오고, 두 손잡이는 최소 간격보다 가까워지지 않는다", async ({
  page,
}) => {
  await page.goto("/demos/range-slider");
  const { low, high, count, rooms, bars } = field(page);
  const { x, midY } = await railBox(page);

  await page.mouse.click(x(240_000), midY);
  await expect(high).toHaveAttribute("aria-valuenow", "240000");
  await expect(high).toBeFocused();
  await expect(low).toHaveAttribute("aria-valuenow", "100000");

  await page.mouse.click(x(70_000), midY);
  await expect(low).toHaveAttribute("aria-valuenow", "70000");
  await expect(low).toBeFocused();
  await expect(count).toHaveText("객실 12곳 중 10곳이 맞아요");

  // 분포 막대 위를 눌러도 같은 방식으로 옮긴다.
  const chart = await page.locator(".range-bars").boundingBox();
  if (!chart) throw new Error("분포 막대를 찾을 수 없습니다.");
  await page.mouse.click(x(120_000), chart.y + chart.height - 4);
  await expect(low).toHaveAttribute("aria-valuenow", "120000");
  await expect(count).toHaveText("객실 12곳 중 6곳이 맞아요");
  await expect(rooms.first()).toContainText("호숫가 방 서쪽");
  await expect(rooms.last()).toContainText("가족 별채");
  await expect(bars).toHaveCount(6);

  // 최소 손잡이를 최대 손잡이 너머로 끌어도 2만 원 앞에서 멈춘다.
  await page.mouse.move(x(120_000), midY);
  await page.mouse.down();
  await page.mouse.move(x(255_000), midY, { steps: 8 });
  await page.mouse.up();
  await expect(low).toHaveAttribute("aria-valuenow", "220000");
  await expect(high).toHaveAttribute("aria-valuenow", "240000");
  await expect(high).toHaveAttribute("aria-valuemin", "240000");
  await expect(count).toHaveText("이 가격대에 맞는 객실이 없어요");
  await expect(rooms).toHaveCount(0);
  await expect(page.getByText("범위를 조금 넓혀 보세요.")).toBeVisible();

  await page.mouse.move(x(240_000), midY);
  await page.mouse.down();
  await page.mouse.move(x(100_000), midY, { steps: 8 });
  await page.mouse.up();
  await expect(high).toHaveAttribute("aria-valuenow", "240000");
  await expect(low).toHaveAttribute("aria-valuenow", "220000");
});

test("방향키는 1만 원씩, Page 키는 10만 원씩, Home과 End는 갈 수 있는 끝까지 옮긴다", async ({
  page,
}) => {
  await page.goto("/demos/range-slider");
  const { low, high, count } = field(page);
  await expect(low).toHaveAccessibleDescription(
    "손잡이를 끌거나 금액을 직접 입력해요.",
  );

  await low.focus();
  await low.press("ArrowRight");
  await expect(low).toHaveAttribute("aria-valuenow", "110000");
  await low.press("ArrowUp");
  await expect(low).toHaveAttribute("aria-valuenow", "120000");
  await low.press("ArrowLeft");
  await low.press("ArrowDown");
  await expect(low).toHaveAttribute("aria-valuenow", "100000");
  await low.press("PageUp");
  await expect(low).toHaveAttribute("aria-valuetext", "1박 최소 180,000원");
  await low.press("Home");
  await expect(low).toHaveAttribute("aria-valuenow", "60000");
  await low.press("ArrowLeft");
  await expect(low).toHaveAttribute("aria-valuenow", "60000");

  await page.keyboard.press("Tab");
  await expect(high).toBeFocused();
  await high.press("End");
  await expect(high).toHaveAttribute("aria-valuenow", "260000");
  await expect(low).toHaveAttribute("aria-valuemax", "240000");
  await high.press("ArrowDown");
  await expect(high).toHaveAttribute("aria-valuenow", "250000");
  await high.press("PageDown");
  await expect(high).toHaveAttribute("aria-valuenow", "150000");
  await high.press("Home");
  await expect(high).toHaveAttribute("aria-valuetext", "1박 최대 80,000원");
  await expect(count).toHaveText("객실 12곳 중 2곳이 맞아요");

  await low.press("End");
  await expect(low).toHaveAttribute("aria-valuenow", "60000");
});

test("숫자 입력란은 범위를 벗어난 값을 가까운 값으로 맞추고 메시지 한 줄로 알린다", async ({
  page,
}) => {
  await page.goto("/demos/range-slider");
  const { low, high, lowInput, highInput, message, count } = field(page);
  const hint = "손잡이를 끌거나 금액을 직접 입력해요.";
  await expect(lowInput).toHaveValue("100,000");
  await expect(lowInput).toHaveAttribute("inputmode", "numeric");
  await expect(message).toHaveText(hint);

  await lowInput.fill("30000");
  await lowInput.press("Enter");
  await expect(low).toHaveAttribute("aria-valuenow", "60000");
  await expect(lowInput).toHaveValue("60,000");
  await expect(message).toHaveText("가장 낮은 60,000원에 맞췄어요.");
  await expect(message).toHaveAttribute("data-tone", "warning");

  // 입력란을 떠날 때도 값을 확정한다.
  await highInput.fill("999999");
  await highInput.press("Tab");
  await expect(high).toHaveAttribute("aria-valuenow", "260000");
  await expect(message).toHaveText("가장 높은 260,000원에 맞췄어요.");

  await lowInput.fill("255000");
  await expect(message).toHaveText(hint);
  await lowInput.press("Enter");
  await expect(low).toHaveAttribute("aria-valuenow", "240000");
  await expect(message).toHaveText(
    "최대 가격보다 20,000원 낮은 240,000원에 맞췄어요.",
  );

  await lowInput.fill("123456");
  await lowInput.press("Enter");
  await expect(lowInput).toHaveValue("120,000");
  await expect(message).toHaveText("10,000원 단위라서 120,000원에 맞췄어요.");

  // 전각 숫자와 쉼표, 단위가 섞여도 숫자만 읽는다.
  await lowInput.fill("１５００００");
  await lowInput.press("Enter");
  await expect(low).toHaveAttribute("aria-valuenow", "150000");
  await expect(message).toHaveText(hint);
  await expect(message).toHaveAttribute("data-tone", "hint");

  await highInput.fill("가나");
  await highInput.press("Enter");
  await expect(highInput).toHaveValue("260,000");
  await expect(message).toHaveText(
    "숫자를 입력해 주세요. 이전 값으로 돌렸어요.",
  );

  await highInput.fill("200,000원");
  await highInput.press("Enter");
  await expect(high).toHaveAttribute("aria-valuenow", "200000");
  await expect(count).toHaveText("객실 12곳 중 3곳이 맞아요");

  // Escape는 입력하던 값을 버리고 지금 값으로 되돌린다.
  await highInput.fill("90000");
  await highInput.press("Escape");
  await expect(highInput).toHaveValue("200,000");
  await expect(high).toHaveAttribute("aria-valuenow", "200000");

  // 손잡이를 움직이면 보정 메시지를 지우고 안내로 돌아간다.
  await lowInput.fill("10");
  await lowInput.press("Enter");
  await expect(message).toHaveAttribute("data-tone", "warning");
  await low.press("ArrowRight");
  await expect(message).toHaveText(hint);
});

test.describe("터치", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 520 } });

  test("누르면 가까운 손잡이가 오고 가로로 끌면 옮기며 세로로 밀면 스크롤만 한다", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "CDP 터치 입력은 Chromium에서만 지원한다.",
    );
    await page.goto("/demos/range-slider");
    const { low, high } = field(page);
    const { x, midY } = await railBox(page);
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

    await page.touchscreen.tap(x(240_000), midY);
    await expect(high).toHaveAttribute("aria-valuenow", "240000");
    await expect(low).toHaveAttribute("aria-valuenow", "100000");

    const from = x(100_000);
    const to = x(150_000);
    await touch("touchStart", from, midY);
    for (let step = 1; step <= 8; step++)
      await touch("touchMove", from + ((to - from) * step) / 8, midY + step);
    await touch("touchEnd", 0, 0);
    await expect(low).toHaveAttribute("aria-valuenow", "150000");

    const scrollBefore = await page.evaluate(() => scrollY);
    await touch("touchStart", x(150_000), midY);
    for (let step = 1; step <= 8; step++)
      await touch("touchMove", x(150_000), midY - step * 18);
    await touch("touchEnd", 0, 0);
    await expect(low).toHaveAttribute("aria-valuenow", "150000");
    await expect(high).toHaveAttribute("aria-valuenow", "240000");
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(scrollBefore);
  });
});
