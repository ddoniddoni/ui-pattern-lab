import { expect, test, type Locator, type Page } from "@playwright/test";

function parts(page: Page) {
  return {
    stage: page.getByRole("group", { name: /^명함 사진,/ }),
    frame: page.locator(".cropper-frame"),
    slider: page.getByRole("slider", { name: "확대 배율" }),
    message: page.locator(".cropper-message"),
    spoken: page.locator('.cropper > .sr-only[aria-live="polite"]'),
    photos: page.locator(".crop-photo"),
  };
}

async function frameBox(frame: Locator) {
  await frame.scrollIntoViewIfNeeded();
  const box = await frame.boundingBox();
  if (!box) throw new Error("자르기 틀을 찾을 수 없습니다.");
  return { ...box, cx: box.x + box.width / 2, cy: box.y + box.height / 2 };
}

/** 사진 영역의 이름에서 지금 값을 읽는다. 픽셀 반올림으로 1% 오차를 둔다. */
async function readValue(stage: Locator) {
  const name = (await stage.getAttribute("aria-label")) ?? "";
  const match = /가로 (\d+)%, 세로 (\d+)%, ([\d.]+)배/.exec(name);
  if (!match) throw new Error(`사진 위치를 읽을 수 없습니다: ${name}`);
  return { x: Number(match[1]), y: Number(match[2]), zoom: Number(match[3]) };
}

function near(stage: Locator, axis: "x" | "y", expected: number) {
  return expect
    .poll(async () => Math.abs((await readValue(stage))[axis] - expected))
    .toBeLessThanOrEqual(1);
}

test("방향키와 확대 키, 슬라이더로 맞추고 빈 곳이 생기기 전에 멈춘다", async ({
  page,
}) => {
  await page.goto("/demos/image-cropper");
  const { stage, slider, message, spoken } = parts(page);
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 62%, 세로 48%, 1.5배",
  );
  await expect(stage).toHaveAccessibleDescription(/앞치마.*방향키/);
  await expect(message).toHaveText("사진을 끌거나 방향키로 옮겨요.");
  await expect(
    page.getByText("예제라서 사진 파일을 만들거나 올리지 않아요"),
  ).toBeVisible();

  // 사진이 누른 방향으로 움직여 틀 가운데 지점은 반대로 간다.
  await stage.press("ArrowRight");
  await stage.press("ArrowDown");
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 61%, 세로 47%, 1.5배",
  );
  // 위치 알림은 조작을 멈춘 뒤에 한 번만 바뀐다.
  await expect(spoken).toHaveText("가로 62%, 세로 48%, 1.5배");
  await expect(spoken).toHaveText("가로 61%, 세로 47%, 1.5배");

  // 배율 1.5에서 틀은 사진 가로의 절반을 보여 주므로 가운데 지점은
  // 25%에서 75%까지만 간다.
  await stage.press("Shift+ArrowLeft");
  await expect(message).toHaveText("사진을 끌거나 방향키로 옮겨요.");
  await stage.press("Shift+ArrowLeft");
  await stage.press("Shift+ArrowLeft");
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 75%, 세로 47%, 1.5배",
  );
  await expect(message).toHaveText("더 옮기면 빈 곳이 생겨요");

  await stage.press("+");
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 75%, 세로 47%, 1.6배",
  );
  await expect(message).toHaveText("사진을 끌거나 방향키로 옮겨요.");
  // 줄이면 보이는 범위가 넓어져 위치가 안쪽(71.15%)으로 당겨진다.
  await stage.press("-");
  await stage.press("-");
  await stage.press("-");
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 71%, 세로 47%, 1.3배",
  );
  await expect(slider).toHaveAttribute("aria-valuetext", "1.3배");

  await slider.press("PageUp");
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", "1.9배");
  await slider.press("End");
  await expect(stage).toHaveAccessibleName(/3\.0배$/);
  await slider.press("ArrowUp");
  await expect(message).toHaveText("최대 3.0배까지 확대해요");
  await expect(slider).toHaveAttribute("aria-valuetext", "3.0배");

  // 배율 1에서는 세로로 남는 곳이 없어 가운데에 고정된다.
  await slider.press("Home");
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 63%, 세로 50%, 1.0배",
  );
  await stage.press("ArrowUp");
  await expect(message).toHaveText("더 옮기면 빈 곳이 생겨요");
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 63%, 세로 50%, 1.0배",
  );

  await page.getByRole("button", { name: "사진 확대" }).click();
  await expect(slider).toHaveAttribute("aria-valuetext", "1.1배");
  const zoomOut = page.getByRole("button", { name: "사진 축소" });
  await zoomOut.click();
  await zoomOut.click();
  await expect(slider).toHaveAttribute("aria-valuetext", "1.0배");
  await expect(message).toHaveText("더 줄이면 빈 곳이 생겨요");
});

test("끌어서 옮기고 끝에서 멈추며 미리보기가 같은 값을 그린다", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demos/image-cropper");
  const { stage, frame, message, photos } = parts(page);
  await expect(photos).toHaveCount(3);
  const box = await frameBox(frame);

  await page.mouse.move(box.cx, box.cy);
  await page.mouse.down();
  await expect(stage).toBeFocused();
  await page.mouse.move(box.cx + box.width * 0.2, box.cy + box.height * 0.1, {
    steps: 5,
  });
  await page.mouse.up();
  // 배율 1.5에서 틀은 사진 가로의 50%, 세로의 2/3를 보여 준다.
  await near(stage, "x", 52);
  await near(stage, "y", 41);
  await expect(stage).toHaveAccessibleName(/1\.5배$/);

  // 결과 미리보기는 같은 값으로 그려 사진 위치와 크기가 같다.
  const style = await photos.first().getAttribute("style");
  expect(style).toContain("translate(");
  await expect(photos.nth(1)).toHaveAttribute("style", style ?? "");
  await expect(photos.nth(2)).toHaveAttribute("style", style ?? "");

  // 틀 밖으로 멀리 끌어도 사진 끝이 틀 가장자리에서 멈춘다.
  await page.mouse.move(box.cx, box.cy);
  await page.mouse.down();
  await page.mouse.move(box.cx + box.width * 1.5, box.cy, { steps: 6 });
  await expect(message).toHaveText("더 옮기면 빈 곳이 생겨요");
  await page.mouse.up();
  await expect(stage).toHaveAccessibleName(/가로 25%/);
  const photo = await photos.first().boundingBox();
  if (!photo) throw new Error("사진을 찾을 수 없습니다.");
  expect(photo.x).toBeLessThanOrEqual(box.x + 0.5);
  expect(photo.x + photo.width).toBeGreaterThanOrEqual(box.x + box.width - 0.5);
  expect(photo.y).toBeLessThanOrEqual(box.y + 0.5);
  expect(photo.y + photo.height).toBeGreaterThanOrEqual(
    box.y + box.height - 0.5,
  );
  await expect(photos.nth(1)).toHaveAttribute(
    "style",
    (await photos.first().getAttribute("style")) ?? "",
  );
});

test("사진을 바꾸면 그 사진의 처음 자리로 가고 처음 위치로 버튼이 되돌린다", async ({
  page,
}) => {
  await page.goto("/demos/image-cropper");
  const { stage, photos } = parts(page);
  const reset = page.getByRole("button", { name: "처음 위치로" });

  await page.getByRole("radio", { name: "가게 고양이" }).check();
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 66%, 세로 50%, 1.6배",
  );
  await expect(stage).toHaveAccessibleDescription(/주황색 고양이/);
  await stage.press("ArrowLeft");
  await stage.press("+");
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 67%, 세로 50%, 1.7배",
  );
  await expect(photos.nth(1)).toHaveAttribute(
    "style",
    (await photos.first().getAttribute("style")) ?? "",
  );
  await reset.click();
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 66%, 세로 50%, 1.6배",
  );

  await page.getByRole("radio", { name: "가게 앞" }).check();
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 50%, 세로 50%, 1.0배",
  );
  for (let press = 0; press < 5; press++) await stage.press("ArrowLeft");
  await expect(stage).toHaveAccessibleName(/가로 55%/);
  await reset.click();
  await expect(stage).toHaveAccessibleName(
    "명함 사진, 가로 50%, 세로 50%, 1.0배",
  );
  await expect(page.getByRole("radio", { name: "가게 앞" })).toBeChecked();
});

test.describe("휠", () => {
  test.use({ viewport: { width: 420, height: 640 } });

  test("사진 영역 안의 휠은 확대만 하고 바깥에서는 페이지를 스크롤한다", async ({
    page,
  }) => {
    await page.goto("/demos/image-cropper");
    const { stage, frame, slider } = parts(page);
    const box = await frameBox(frame);
    const before = await page.evaluate(() => window.scrollY);

    await page.mouse.move(box.cx, box.cy);
    await page.mouse.wheel(0, -100);
    // 1.5배에 e^0.2를 곱한 1.83배. 가운데에서 확대해 위치는 그대로다.
    await expect(slider).toHaveAttribute("aria-valuetext", "1.8배");
    await expect(stage).toHaveAccessibleName(/가로 62%, 세로 48%, 1\.8배$/);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);

    await page.mouse.move(4, box.cy);
    await page.mouse.wheel(0, 200);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(before);
    await expect(slider).toHaveAttribute("aria-valuetext", "1.8배");
  });
});

test.describe("터치", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 320, height: 640 },
    reducedMotion: "reduce",
  });

  test("두 손가락으로 확대하고 한 손가락으로 끌며 가로로 넘치지 않는다", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "CDP 터치 입력은 Chromium에서만 지원한다.",
    );
    await page.goto("/demos/image-cropper?theme=dark");
    const { stage, frame } = parts(page);
    await expect(page.locator(".cropper-stage")).toHaveCSS(
      "touch-action",
      "none",
    );
    const box = await frameBox(frame);
    const before = await page.evaluate(() => window.scrollY);
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: "touchStart" | "touchMove" | "touchEnd",
      points: { x: number; y: number }[],
    ) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
    const pair = (gap: number) => [
      { x: box.cx - gap, y: box.cy },
      { x: box.cx + gap, y: box.cy },
    ];

    // 손가락 사이를 두 배로 벌리면 1.5배가 3배가 된다.
    await touch("touchStart", pair(20));
    for (let step = 1; step <= 8; step++)
      await touch("touchMove", pair(20 + (20 * step) / 8));
    await touch("touchEnd", []);
    await expect(stage).toHaveAccessibleName(
      "명함 사진, 가로 62%, 세로 48%, 3.0배",
    );

    // 배율 3에서 틀은 사진 가로의 1/4을 보여 준다. 왼쪽으로 틀 너비의
    // 10%만큼 끌면 가운데 지점은 2.5% 오른쪽으로 간다.
    await touch("touchStart", [{ x: box.cx, y: box.cy }]);
    for (let step = 1; step <= 6; step++)
      await touch("touchMove", [
        { x: box.cx - (box.width * 0.1 * step) / 6, y: box.cy },
      ]);
    await touch("touchEnd", []);
    await near(stage, "x", 64.5);
    await expect(stage).toHaveAccessibleName(/3\.0배$/);

    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    expect(await page.evaluate(() => window.visualViewport?.scale ?? 1)).toBe(
      1,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
});
