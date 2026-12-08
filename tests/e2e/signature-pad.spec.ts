import { expect, test, type Page } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };
type Point = readonly [number, number];

// 영역 비율 좌표로 적은 획. 길이는 영역 너비를 1로 본 단위다.
// 지그재그는 약 1.55, 가로선은 0.6, 짧은 선은 0.15라서 기준 1.2와 비교하기 쉽다.
const zigzag: Point[] = [
  [0.1, 0.7],
  [0.26, 0.2],
  [0.42, 0.75],
  [0.58, 0.2],
  [0.74, 0.75],
  [0.9, 0.25],
];
const line: Point[] = [
  [0.2, 0.5],
  [0.8, 0.5],
];
const short: Point[] = [
  [0.4, 0.5],
  [0.55, 0.5],
];

function parts(page: Page) {
  return {
    canvas: page.locator(".signature-paper canvas"),
    message: page.locator(".signature-message"),
    undo: page.getByRole("button", { name: "되돌리기" }),
    clear: page.getByRole("button", { name: "지우기" }),
    pad: (state: string) =>
      page.getByRole("img", { name: `서명 그리기 영역, ${state}` }),
  };
}

async function padBox(page: Page) {
  const canvas = parts(page).canvas;
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("서명 그리기 영역을 찾을 수 없습니다.");
  return box;
}

async function draw(page: Page, box: Box, points: readonly Point[]) {
  const at = ([x, y]: Point) =>
    [box.x + box.width * x, box.y + box.height * y] as const;
  const [startX, startY] = at(points[0]);
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  for (const point of points.slice(1)) {
    const [x, y] = at(point);
    await page.mouse.move(x, y, { steps: 6 });
  }
  await page.mouse.up();
}

test("마우스로 그린 획 수가 영역 이름에 담기고 되돌리기와 지우기가 동작한다", async ({
  page,
}) => {
  await page.goto("/demos/signature-pad");
  const { message, undo, clear, pad } = parts(page);
  await expect(pad("비어 있음")).toBeVisible();
  await expect(message).toContainText("키보드로는 이름으로 서명하세요");
  await expect(undo).toHaveAttribute("aria-disabled", "true");
  await expect(clear).toHaveAttribute("aria-disabled", "true");

  const box = await padBox(page);
  await draw(page, box, short);
  await expect(pad("획 1개")).toBeVisible();
  await expect(message).toHaveAttribute("data-tone", "warning");
  await expect(message).toContainText("서명이 너무 짧아요");
  await expect(undo).not.toHaveAttribute("aria-disabled");

  await undo.click();
  await expect(pad("비어 있음")).toBeVisible();
  await expect(message).toHaveAttribute("data-tone", "hint");

  await draw(page, box, zigzag);
  await expect(pad("획 1개")).toBeVisible();
  await expect(message).toHaveText("획 1개로 서명했어요.");
  await draw(page, box, line);
  await expect(pad("획 2개")).toBeVisible();
  await expect(message).toHaveText("획 2개로 서명했어요.");

  // 되돌리기는 마지막 획만, 지우기는 모든 획을 지운다.
  await undo.click();
  await expect(pad("획 1개")).toBeVisible();
  await draw(page, box, short);
  await expect(pad("획 2개")).toBeVisible();
  await clear.click();
  await expect(pad("비어 있음")).toBeVisible();
  await expect(clear).toHaveAttribute("aria-disabled", "true");
  // 포커스를 잃지 않도록 비활성 상태에서도 버튼에 머문다.
  await expect(clear).toBeFocused();
});

test("짧은 서명은 제출되지 않고 충분히 그리면 미리보기만 보여 준다", async ({
  page,
}) => {
  await page.goto("/demos/signature-pad");
  const { message, pad } = parts(page);
  const submit = page.getByRole("button", { name: "동의하고 체크인" });

  await submit.click();
  await expect(message).toHaveAttribute("data-tone", "error");
  await expect(message).toHaveText("서명을 그리거나 이름으로 서명해 주세요.");

  const box = await padBox(page);
  await draw(page, box, short);
  await expect(message).toContainText("서명이 너무 짧아요");
  await submit.click();
  await expect(message).toHaveAttribute("data-tone", "warning");
  await expect(page.locator(".checkin-done")).toHaveCount(0);

  await draw(page, box, zigzag);
  await expect(pad("획 2개")).toBeVisible();
  await expect(message).toHaveAttribute("data-tone", "success");
  await submit.click();

  const done = page.locator(".checkin-done");
  await expect(done).toBeFocused();
  await expect(done).toHaveAttribute("role", "status");
  await expect(done).toContainText("이용 수칙에 동의했어요.");
  const preview = done.getByRole("img", { name: "그린 서명, 획 2개" });
  await expect(preview).toBeVisible();
  const path = await preview.locator("path").getAttribute("d");
  expect(path?.match(/M/g)).toHaveLength(2);
  await expect(done).toContainText("예제라서 서명을 저장하거나 보내지 않아요.");

  // 고치러 돌아가면 그린 획이 남아 있고 고른 서명 방법에 포커스가 간다.
  await page.getByRole("button", { name: "서명 고치기" }).click();
  await expect(pad("획 2개")).toBeVisible();
  await expect(page.getByRole("radio", { name: "직접 그리기" })).toBeFocused();
});

test("키보드로 이름으로 서명을 고르고 입력한 이름을 서명체로 제출한다", async ({
  page,
}) => {
  await page.goto("/demos/signature-pad");
  const { message, pad } = parts(page);
  const methods = page.getByRole("radiogroup", { name: "서명 방법" });
  const drawMode = methods.getByRole("radio", { name: "직접 그리기" });
  const typeMode = methods.getByRole("radio", { name: "이름으로 서명" });

  // 그린 획은 방법을 바꿔도 남는다.
  await draw(page, await padBox(page), zigzag);
  await expect(pad("획 1개")).toBeVisible();

  await page.getByText("김하늘 님").click();
  await page.keyboard.press("Tab");
  await expect(drawMode).toBeFocused();
  await expect(drawMode).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("ArrowRight");
  await expect(typeMode).toBeFocused();
  await expect(typeMode).toHaveAttribute("aria-checked", "true");
  await expect(drawMode).toHaveAttribute("tabindex", "-1");
  await expect(pad("획 1개")).toHaveCount(0);
  await expect(message).toContainText("이름을 입력해 서명을 대신할 수 있어요");

  await page.keyboard.press("Tab");
  const name = page.getByRole("textbox", { name: "서명에 쓸 이름" });
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription(/이름을 입력해/);

  await page.keyboard.press("Enter");
  await expect(message).toHaveAttribute("data-tone", "error");
  await expect(message).toHaveText("서명에 쓸 이름을 입력해 주세요.");
  await expect(name).toBeFocused();

  await name.fill("김");
  await expect(message).toHaveAttribute("data-tone", "warning");
  await expect(message).toHaveText("이름을 2글자 이상 입력해 주세요.");
  await name.fill("김하늘");
  await expect(message).toHaveAttribute("data-tone", "success");
  const script = page.locator(".signature-typed .signature-script");
  await expect(script).toHaveText("김하늘");
  await expect(script).toHaveCSS("font-style", "italic");

  // 고른 칸에서 방향키와 Home, End로 두 방법을 오간다.
  await typeMode.focus();
  await page.keyboard.press("End");
  await expect(typeMode).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Home");
  await expect(drawMode).toHaveAttribute("aria-checked", "true");
  await expect(pad("획 1개")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(typeMode).toBeFocused();
  await expect(name).toHaveValue("김하늘");

  await name.press("Enter");
  const done = page.locator(".checkin-done");
  await expect(done).toBeFocused();
  await expect(done.locator(".signature-script")).toHaveText("김하늘");
});

test("화면 크기가 바뀌어도 획 수와 모양을 비율 좌표로 다시 그린다", async ({
  page,
}) => {
  await page.goto("/demos/signature-pad");
  const { canvas, pad } = parts(page);
  await expect(canvas).toHaveCSS("touch-action", "pinch-zoom");
  const box = await padBox(page);
  await draw(page, box, zigzag);
  await draw(page, box, line);
  await expect(pad("획 2개")).toBeVisible();

  // 캔버스 픽셀 크기와 가로선 가운데, 아무것도 그리지 않은 윗부분을 확인한다.
  const sample = () =>
    canvas.evaluate((node: HTMLCanvasElement) => {
      const rect = node.getBoundingClientRect();
      const context = node.getContext("2d");
      const alpha = (x: number, y: number) => {
        const pixel = context?.getImageData(
          Math.floor(node.width * x),
          Math.floor(node.height * y),
          1,
          1,
        );
        return pixel ? pixel.data[3] : 0;
      };
      return {
        sized: node.width === Math.round(rect.width * devicePixelRatio),
        line: alpha(0.5, 0.5) > 0,
        blank: alpha(0.5, 0.08) === 0,
      };
    });
  await expect.poll(sample).toEqual({ sized: true, line: true, blank: true });

  await page.setViewportSize({ width: 320, height: 720 });
  await expect
    .poll(async () => (await canvas.boundingBox())?.width ?? box.width)
    .toBeLessThan(box.width - 40);
  await expect(pad("획 2개")).toBeVisible();
  await expect.poll(sample).toEqual({ sized: true, line: true, blank: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );

  // 좁은 화면에서도 버튼은 44px 이상이고 그리기를 이어 갈 수 있다.
  for (const name of ["되돌리기", "지우기"]) {
    const button = await page.getByRole("button", { name }).boundingBox();
    expect(button!.height).toBeGreaterThanOrEqual(44);
    expect(button!.width).toBeGreaterThanOrEqual(44);
  }
  await draw(page, await padBox(page), short);
  await expect(pad("획 3개")).toBeVisible();

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(pad("획 3개")).toBeVisible();
  await expect.poll(sample).toEqual({ sized: true, line: true, blank: true });
});
