import { expect, test, type Locator, type Page } from "@playwright/test";

const hint = "영역을 끌거나 HEX 값을 입력해요.";

function picker(page: Page) {
  const group = page.getByRole("group", { name: "스티커 배경색" });
  return {
    area: group.getByRole("slider", { name: "채도와 밝기" }),
    hue: group.getByRole("slider", { name: "색상" }),
    recent: group
      .getByRole("radiogroup", { name: "최근 색" })
      .getByRole("radio"),
    swatches: group.getByRole("radiogroup", { name: "견본" }),
    input: group.getByRole("textbox", { name: "HEX 값" }),
    output: page.locator(".color-output"),
    message: page.locator(".color-message"),
    caption: page.locator(".color-preview figcaption"),
  };
}

async function boxOf(locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("요소의 위치를 찾을 수 없습니다.");
  return {
    /** 상자 안 비율 위치의 화면 좌표 */
    at: (x: number, y: number) =>
      [box.x + box.width * x, box.y + box.height * y] as const,
  };
}

async function areaValues(area: Locator) {
  const text = (await area.getAttribute("aria-valuetext")) ?? "";
  const [, s, v] = /채도 (\d+)%, 밝기 (\d+)%/.exec(text) ?? [];
  return { s: Number(s), v: Number(v) };
}

// 포인터 좌표가 정수 픽셀로 잘리면 1% 안팎이 어긋날 수 있어 여유를 둔다.
async function expectArea(area: Locator, s: number, v: number) {
  await expect
    .poll(async () => {
      const now = await areaValues(area);
      return Math.max(Math.abs(now.s - s), Math.abs(now.v - v));
    })
    .toBeLessThanOrEqual(1);
}

async function expectHue(hue: Locator, h: number) {
  await expect
    .poll(async () => {
      const now = Number(await hue.getAttribute("aria-valuenow"));
      return Math.abs(now - h);
    })
    .toBeLessThanOrEqual(2);
}

test("영역은 방향키로 채도와 밝기를 1%씩, Shift와 함께 10%씩 바꾸고 떠날 때 최근 색에 남긴다", async ({
  page,
}) => {
  await page.goto("/demos/color-picker");
  const { area, hue, recent, input, output, message, caption } = picker(page);
  await expect(area).toHaveAttribute("aria-valuetext", "채도 68%, 밝기 95%");
  await expect(output).toContainText("#F2C14E");
  await expect(output).toContainText("노랑");
  await expect(message).toHaveText(hint);
  await expect(page.getByText("아직 없어요")).toBeVisible();
  await expect(recent).toHaveCount(0);
  await expect(page.getByText("실제로 주문하지 않아요")).toBeVisible();

  await area.focus();
  await area.press("ArrowRight");
  await expect(area).toHaveAttribute("aria-valuetext", "채도 69%, 밝기 95%");
  await area.press("Shift+ArrowLeft");
  await expect(area).toHaveAttribute("aria-valuetext", "채도 59%, 밝기 95%");
  await area.press("ArrowDown");
  await expect(area).toHaveAttribute("aria-valuetext", "채도 59%, 밝기 94%");
  // 끝을 넘는 값은 100%에서 멈춘다.
  await area.press("Shift+ArrowUp");
  await expect(area).toHaveAttribute("aria-valuetext", "채도 59%, 밝기 100%");
  await expect(input).toHaveValue("#FFD269");
  await expect(caption).toContainText("배경 #FFD269 노랑");
  // 방향키로 고르는 동안에는 최근 색에 넣지 않는다.
  await expect(recent).toHaveCount(0);

  await page.keyboard.press("Tab");
  await expect(hue).toBeFocused();
  await expect(recent).toHaveCount(1);
  await expect(recent.first()).toHaveAttribute("aria-label", "노랑 #FFD269");
  await expect(recent.first()).toHaveAttribute("aria-checked", "true");
});

test("색상 막대는 방향키와 Shift, Page 키, Home과 End로 옮기고 채도와 밝기는 그대로 둔다", async ({
  page,
}) => {
  await page.goto("/demos/color-picker");
  const { area, hue, input } = picker(page);
  await expect(hue).toHaveAttribute("aria-valuetext", "42도, 노랑");

  await hue.focus();
  await hue.press("End");
  await expect(hue).toHaveAttribute("aria-valuetext", "359도, 빨강");
  await hue.press("Home");
  await expect(hue).toHaveAttribute("aria-valuetext", "0도, 빨강");
  await hue.press("ArrowLeft");
  await expect(hue).toHaveAttribute("aria-valuenow", "0");
  await hue.press("ArrowRight");
  await expect(hue).toHaveAttribute("aria-valuenow", "1");
  await hue.press("Shift+ArrowUp");
  await expect(hue).toHaveAttribute("aria-valuenow", "11");
  await hue.press("PageUp");
  await expect(hue).toHaveAttribute("aria-valuetext", "21도, 주황");
  await expect(area).toHaveAttribute("aria-valuetext", "채도 68%, 밝기 95%");
  await expect(input).toHaveValue("#F2874E");
});

test("영역과 색상 막대를 누르고 끌면 색이 따라오고, 손을 떼면 최근 색에 남기며 Escape는 되돌린다", async ({
  page,
}) => {
  await page.goto("/demos/color-picker");
  const { area, hue, recent, input } = picker(page);
  const field = await boxOf(page.locator(".color-area"));

  await page.mouse.click(...field.at(0.25, 0.5));
  await expect(area).toBeFocused();
  await expectArea(area, 25, 50);
  await expect(recent).toHaveCount(1);

  await page.mouse.move(...field.at(0.25, 0.5));
  await page.mouse.down();
  await page.mouse.move(...field.at(0.8, 0.2), { steps: 6 });
  await page.mouse.up();
  await expectArea(area, 80, 80);
  await expect(recent).toHaveCount(2);
  const dragged = await input.inputValue();
  await expect(recent.first()).toHaveAttribute(
    "aria-label",
    new RegExp(`${dragged}$`),
  );

  // 영역 밖으로 끌어도 끝에서 멈춘다.
  await page.mouse.move(...field.at(0.8, 0.2));
  await page.mouse.down();
  await page.mouse.move(...field.at(1.2, -0.1), { steps: 4 });
  await expect(area).toHaveAttribute("aria-valuetext", "채도 100%, 밝기 100%");
  // 끄는 중에 Escape를 누르면 누르기 전 색으로 돌아가고 최근 색에 넣지 않는다.
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expectArea(area, 80, 80);
  await expect(input).toHaveValue(dragged);
  await expect(recent).toHaveCount(2);

  const rail = await boxOf(page.locator(".color-hue-rail"));
  await page.mouse.click(...rail.at(200 / 359, 0.5));
  await expect(hue).toBeFocused();
  await expectHue(hue, 200);
  await expect(hue).toHaveAttribute("aria-valuetext", /도, 파랑$/);
  await expectArea(area, 80, 80);
  await expect(recent).toHaveCount(3);
});

test("HEX 입력은 3자리와 6자리, # 생략을 받고 잘못된 값은 알린 뒤 떠나면 되돌린다", async ({
  page,
}) => {
  await page.goto("/demos/color-picker");
  const { area, input, output, message, recent } = picker(page);
  await expect(input).toHaveValue("#F2C14E");

  await input.fill("3a7");
  await expect(message).toHaveText(hint);
  await input.press("Enter");
  await expect(input).toHaveValue("#33AA77");
  await expect(output).toContainText("청록");
  await expect(area).toHaveAttribute("aria-valuetext", "채도 70%, 밝기 67%");
  await expect(recent.first()).toHaveAttribute("aria-label", "청록 #33AA77");

  await input.fill("#12g");
  await expect(message).toHaveText("0에서 9, A에서 F만 쓸 수 있어요.");
  await expect(message).toHaveAttribute("data-tone", "warning");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  // Enter는 고칠 수 있게 입력한 글자를 남겨 둔다.
  await input.press("Enter");
  await expect(input).toHaveValue("#12g");
  await input.press("Tab");
  await expect(input).toHaveValue("#33AA77");
  await expect(message).toHaveText(
    "올바른 값이 아니라 이전 색으로 되돌렸어요.",
  );
  await expect(input).not.toHaveAttribute("aria-invalid", "true");

  await input.fill("12345");
  await input.press("Enter");
  await expect(message).toHaveText("3자리나 6자리로 입력해 주세요.");
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("12345");
  // Escape는 입력하던 값을 버리고 지금 색으로 되돌린다.
  await input.press("Escape");
  await expect(input).toHaveValue("#33AA77");
  await expect(message).toHaveText(hint);

  // 앞뒤 공백과 전각 글자도 읽는다.
  await input.fill(" ａｂｃｄｅｆ ");
  await input.press("Enter");
  await expect(input).toHaveValue("#ABCDEF");
  await expect(output).toContainText("연한 파랑");
  await expect(recent).toHaveCount(2);
  await expect(recent.first()).toHaveAttribute(
    "aria-label",
    "연한 파랑 #ABCDEF",
  );
});

test("견본은 라디오 그룹으로 고르고, 고른 색 위 글자 대비가 4.5:1보다 낮으면 경고한다", async ({
  page,
}) => {
  await page.goto("/demos/color-picker");
  const { swatches, recent, input, message, caption } = picker(page);
  const inks = page.getByRole("group", { name: "글자색" });
  await expect(
    inks.getByRole("radio", { name: "검정 글자, 대비 12.5:1, 추천" }),
  ).toBeChecked();
  await expect(
    swatches.getByRole("radio", { name: "해바라기 노랑 #F2C14E" }),
  ).toHaveAttribute("aria-checked", "true");

  const indigo = swatches.getByRole("radio", { name: "쪽빛 #2E5BB8" });
  await indigo.click();
  await expect(indigo).toHaveAttribute("aria-checked", "true");
  await expect(input).toHaveValue("#2E5BB8");
  await expect(message).toHaveText("검정 글자 대비 3.3:1, 4.5:1보다 낮아요.");
  await expect(message).toHaveAttribute("data-tone", "warning");
  await expect(caption).toContainText("검정 글자 대비 3.3:1");
  // 견본은 이미 늘 보이므로 최근 색에 넣지 않는다.
  await expect(recent).toHaveCount(0);

  const white = inks.getByRole("radio", { name: "흰 글자, 대비 6.3:1, 추천" });
  await white.check();
  await expect(message).toHaveText(hint);
  await expect(caption).toContainText("흰 글자 대비 6.3:1");

  await indigo.focus();
  await indigo.press("ArrowRight");
  const pine = swatches.getByRole("radio", { name: "솔잎 #2F7D5B" });
  await expect(pine).toBeFocused();
  await expect(pine).toHaveAttribute("aria-checked", "true");
  await expect(indigo).toHaveAttribute("aria-checked", "false");
  await expect(input).toHaveValue("#2F7D5B");
  await expect(message).toHaveText(hint);

  await pine.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  const plum = swatches.getByRole("radio", { name: "자두 #C2457A" });
  await expect(plum).toBeFocused();
  await expect(input).toHaveValue("#C2457A");
  await inks.getByRole("radio", { name: /^검정 글자/ }).check();
  await expect(message).toHaveText("검정 글자 대비 4.4:1, 4.5:1보다 낮아요.");

  // 입력란의 문제는 대비 경고보다 먼저 보여 준다.
  await input.fill("zz");
  await expect(message).toHaveText("0에서 9, A에서 F만 쓸 수 있어요.");
  await input.press("Escape");
  await expect(message).toHaveText("검정 글자 대비 4.4:1, 4.5:1보다 낮아요.");

  await plum.focus();
  await plum.press("End");
  await expect(
    swatches.getByRole("radio", { name: "미색 #F4EFE6" }),
  ).toHaveAttribute("aria-checked", "true");
  await expect(message).toHaveText(hint);
  await page.keyboard.press("Home");
  await expect(
    swatches.getByRole("radio", { name: "해바라기 노랑 #F2C14E" }),
  ).toBeFocused();
  await expect(input).toHaveValue("#F2C14E");
});

test("최근 색은 새로 확정한 색부터 다섯 개까지 두고, 골라도 순서를 바꾸지 않는다", async ({
  page,
}) => {
  await page.goto("/demos/color-picker");
  const { recent, input } = picker(page);
  for (const value of ["111", "222", "333", "444", "555", "666"]) {
    await input.fill(value);
    await input.press("Enter");
  }
  const labels = [
    "어두운 회색 #666666",
    "어두운 회색 #555555",
    "어두운 회색 #444444",
    "어두운 회색 #333333",
    "검정 #222222",
  ];
  await expect(recent).toHaveCount(5);
  for (const [index, label] of labels.entries()) {
    await expect(recent.nth(index)).toHaveAttribute("aria-label", label);
  }

  await recent.nth(2).click();
  await expect(input).toHaveValue("#444444");
  await expect(recent.nth(2)).toHaveAttribute("aria-checked", "true");
  await expect(recent.first()).toHaveAttribute("aria-label", labels[0]);
  await recent.nth(2).press("ArrowRight");
  await expect(recent.nth(3)).toBeFocused();
  await expect(input).toHaveValue("#333333");

  // 이미 있는 색을 다시 확정하면 맨 앞으로 옮기고 중복으로 두지 않는다.
  await input.fill("555");
  await input.press("Enter");
  await expect(recent).toHaveCount(5);
  await expect(recent.first()).toHaveAttribute("aria-label", labels[1]);
  await expect(recent.nth(1)).toHaveAttribute("aria-label", labels[0]);
});

test("320px 화면에서도 가로로 넘치지 않는다", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/demos/color-picker");
  await expect(picker(page).area).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
