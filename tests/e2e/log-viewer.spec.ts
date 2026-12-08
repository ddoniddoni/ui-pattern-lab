import { expect, test, type Locator, type Page } from "@playwright/test";

const tick = 800;
const openingLines = 24;
const start = new Date("2026-12-08T00:30:00Z").getTime();

function parts(page: Page) {
  const root = page.locator(".log-viewer");
  const log = page.getByRole("log", { name: "인쇄기 작업 로그" });
  return {
    log,
    lines: log.getByRole("listitem"),
    follow: page.getByRole("button", { name: "따라가기" }),
    jump: page.getByRole("button", { name: /맨 아래로$/ }),
    levels: page.getByRole("group", { name: "수준 필터" }),
    search: page.getByRole("searchbox", { name: "로그 검색" }),
    summary: root.locator(".log-viewer-summary"),
    alert: root.getByRole("alert"),
    status: root.getByRole("status"),
  };
}

// 데모가 용지 이야기를 넣는 순번. 23줄마다 용지 부족 경고, 37줄마다 용지 걸림 오류와 해결 안내.
function hasPaper(seq: number) {
  return seq % 37 === 30 || seq % 37 === 34 || seq % 23 === 5;
}

function paperLines(lastSeq: number) {
  let count = 0;
  for (let seq = 0; seq <= lastSeq; seq += 1) {
    if (hasPaper(seq)) count += 1;
  }
  return count;
}

async function seqOf(line: Locator) {
  const id = await line.getAttribute("data-log-id");
  return Number(id?.replace("line-", ""));
}

// 시계가 흐르는 동안 하이드레이션이 끝나 첫 새 줄을 받으면 시계를 멈춘다.
// 화면이 더 바뀌지 않을 때까지 기다려 마지막 순번을 돌려준다.
async function startReceiving(page: Page, lines: Locator) {
  await expect(lines).not.toHaveCount(openingLines);
  await page.clock.pauseAt(start + 60_000);
  let last = -1;
  await expect
    .poll(
      async () => {
        const seq = await seqOf(lines.last());
        const still = seq === last;
        last = seq;
        return still;
      },
      { intervals: [100] },
    )
    .toBe(true);
  return last;
}

function distanceFromBottom(log: Locator) {
  return log.evaluate(
    (element) =>
      element.scrollHeight - element.scrollTop - element.clientHeight,
  );
}

// 두 번 연달아 잰 스크롤 위치가 같으면 스크롤이 끝난 것으로 본다.
async function waitForScrollEnd(log: Locator) {
  let last = -1;
  await expect
    .poll(
      async () => {
        const top = await log.evaluate((element) => element.scrollTop);
        const still = top === last;
        last = top;
        return still;
      },
      { intervals: [100] },
    )
    .toBe(true);
}

// 로그 영역 위쪽에 걸친 첫 줄의 id와 위쪽에서 떨어진 거리.
function topLine(log: Locator) {
  return log.evaluate((element) => {
    const top = element.getBoundingClientRect().top;
    const lines = element.querySelectorAll<HTMLElement>("[data-log-id]");
    const line = Array.from(lines).find(
      (item) => item.getBoundingClientRect().bottom > top,
    );
    return {
      id: line?.dataset.logId ?? "",
      offset: (line?.getBoundingClientRect().top ?? 0) - top,
    };
  });
}

function offsetOf(log: Locator, id: string) {
  return log.evaluate((element, target) => {
    const line = element.querySelector(`[data-log-id="${target}"]`);
    if (!line) return null;
    return (
      line.getBoundingClientRect().top - element.getBoundingClientRect().top
    );
  }, id);
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: start });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("맨 아래를 따라가다 위로 올리면 멈추고 새 줄 수를 보여 준 뒤 맨 아래로 돌아간다", async ({
  page,
}) => {
  await page.goto("/demos/log-viewer");
  const { log, lines, follow, jump, summary } = parts(page);
  await expect(log).toHaveAttribute("aria-live", "off");
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect(jump).toHaveCount(0);

  const last = await startReceiving(page, lines);
  await expect(lines).toHaveCount(last + 1);
  await expect.poll(() => distanceFromBottom(log)).toBeLessThan(2);
  await page.clock.runFor(tick * 3);
  await expect(lines).toHaveCount(last + 4);
  await expect(summary).toHaveText(`보관 ${last + 4}줄 중 ${last + 4}줄 표시`);
  await expect.poll(() => distanceFromBottom(log)).toBeLessThan(2);

  // 위로 스크롤하면 따라가기를 멈추고 보던 자리를 지킨다.
  await log.hover();
  await page.mouse.wheel(0, -300);
  await waitForScrollEnd(log);
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  await expect(jump).toHaveText("맨 아래로");
  const paused = await log.evaluate((element) => element.scrollTop);
  await page.clock.runFor(tick * 12);
  await expect(jump).toHaveText("새 줄 12개, 맨 아래로");
  await expect(lines).toHaveCount(last + 16);
  expect(await log.evaluate((element) => element.scrollTop)).toBe(paused);

  await jump.click();
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect(follow).toBeFocused();
  await expect(jump).toHaveCount(0);
  await expect.poll(() => distanceFromBottom(log)).toBeLessThan(2);
  await page.clock.runFor(tick);
  await expect(lines).toHaveCount(last + 17);
  await expect.poll(() => distanceFromBottom(log)).toBeLessThan(2);

  // 토글로 멈춰도 새 줄은 계속 받고, 다시 누르면 맨 아래로 간다.
  await follow.click();
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  await page.clock.runFor(tick * 2);
  await expect(jump).toHaveText("새 줄 2개, 맨 아래로");
  await expect(lines).toHaveCount(last + 19);
  await follow.click();
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => distanceFromBottom(log)).toBeLessThan(2);
});

test("수준 필터와 검색은 쌓이는 줄에도 바로 적용하고 오류만 알림 영역에 알린다", async ({
  page,
}) => {
  await page.goto("/demos/log-viewer");
  const { log, lines, levels, search, summary, alert } = parts(page);
  const info = levels.getByRole("button", { name: "정보" });
  const last = await startReceiving(page, lines);
  expect(last).toBeLessThan(28);
  await expect(alert).toHaveText("");

  await info.click();
  await expect(info).toHaveAttribute("aria-pressed", "false");
  await expect(log.locator('[data-level="info"]')).toHaveCount(0);
  // 5번 줄은 용지 부족 경고라 정보를 끄더라도 남는다.
  await expect(log.locator('[data-log-id="line-5"]')).toHaveAttribute(
    "data-level",
    "warn",
  );
  await info.click();
  await expect(info).toHaveAttribute("aria-pressed", "true");
  await expect(lines).toHaveCount(last + 1);

  await search.fill("용지");
  const before = paperLines(last);
  await expect(lines).toHaveCount(before);
  await expect(summary).toHaveText(`검색어 일치 ${before}줄`);
  await expect(log.locator("mark")).toHaveText(Array(before).fill("용지"));

  // 28번 용지 부족, 30번 용지 걸림, 34번 해결 안내가 차례로 들어온다.
  await page.clock.runFor(tick * (34 - last));
  const after = paperLines(34);
  await expect(lines).toHaveCount(after);
  await expect(summary).toHaveText(`검색어 일치 ${after}줄`);
  await expect(lines.last()).toContainText("용지 걸림 해결");
  await expect(alert).toHaveText(
    "오류 09:30:24, 1번 인쇄기 용지 걸림. 뒤 덮개를 열고 걸린 종이를 빼 주세요",
  );

  await search.fill("걸림");
  await expect(log.locator("mark")).toHaveText(["걸림", "걸림"]);
  await expect(lines).toHaveCount(2);
  await search.fill("없는 말");
  await expect(lines).toHaveCount(0);
  await expect(log).toContainText("조건에 맞는 줄이 없어요.");
  await expect(summary).toHaveText("검색어 일치 0줄");
});

test("500줄만 남기고 앞 줄을 지워도 보던 줄은 제자리에 있다", async ({
  page,
}) => {
  await page.goto("/demos/log-viewer");
  const { log, lines, follow, jump, summary } = parts(page);
  await startReceiving(page, lines);

  await page.clock.runFor(tick * 480);
  await expect(lines).toHaveCount(500);
  await expect(summary).toHaveText("보관 500줄 중 500줄 표시");
  await expect.poll(() => distanceFromBottom(log)).toBeLessThan(2);
  const oldest = await seqOf(lines.first());
  expect(oldest).toBeGreaterThan(0);

  await log.evaluate((element) =>
    element.scrollTo({ top: element.scrollHeight / 2, behavior: "instant" }),
  );
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  await waitForScrollEnd(log);
  const anchor = await topLine(log);
  expect(anchor.id).not.toBe("");

  await page.clock.runFor(tick * 10);
  await expect.poll(() => seqOf(lines.first())).toBe(oldest + 10);
  await expect(lines).toHaveCount(500);
  await expect(jump).toHaveText("새 줄 10개, 맨 아래로");
  const offset = await offsetOf(log, anchor.id);
  expect(offset).not.toBeNull();
  expect(Math.abs((offset ?? 0) - anchor.offset)).toBeLessThanOrEqual(1);

  // 100줄을 한꺼번에 받아도 같은 줄이 제자리에 남는다.
  await page.getByRole("button", { name: "100줄 한꺼번에 받기" }).click();
  await expect.poll(() => seqOf(lines.first())).toBe(oldest + 110);
  await expect(jump).toHaveText("새 줄 110개, 맨 아래로");
  const moved = await offsetOf(log, anchor.id);
  expect(Math.abs((moved ?? 0) - anchor.offset)).toBeLessThanOrEqual(1);
});

test("줄 복사 버튼은 하나만 Tab을 받고 방향키로 줄을 옮기며 복사 결과를 알린다", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/demos/log-viewer");
  const { lines, follow, status } = parts(page);
  const last = await startReceiving(page, lines);
  const copyButtons = page.getByRole("button", { name: "줄 복사" });
  await expect(copyButtons).toHaveCount(last + 1);
  await expect(copyButtons.and(page.locator('[tabindex="0"]'))).toHaveCount(1);

  const lastLine = lines.last();
  const lastCopy = lastLine.getByRole("button", { name: "줄 복사" });
  await expect(lastCopy).toHaveAttribute("tabindex", "0");
  await page.getByRole("button", { name: "따라가기" }).focus();
  await page.keyboard.press("Tab");
  await expect(lastCopy).toBeFocused();

  const time = await lastLine.locator("time").textContent();
  const level = await lastLine.locator(".log-viewer-level").textContent();
  const message = await lastLine.locator(".log-viewer-message").textContent();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText(`${time} 줄을 복사했어요.`);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    `${time} [${level}] ${message}`,
  );
  await page.clock.runFor(2000);
  await expect(status).toHaveText("");

  // 위로 옮기면 따라가기를 멈춘다.
  await page.keyboard.press("ArrowUp");
  await expect(
    lines.nth(last - 1).getByRole("button", { name: "줄 복사" }),
  ).toBeFocused();
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Home");
  await expect(
    lines.first().getByRole("button", { name: "줄 복사" }),
  ).toBeFocused();
  await page.keyboard.press("End");
  await expect(lastCopy).toBeFocused();
});

test("320px에서도 가로로 넘치지 않고 새 줄 버튼이 로그 안에 보인다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/demos/log-viewer");
  const { log, lines, follow, jump, search } = parts(page);
  await startReceiving(page, lines);
  await expect(search).toBeVisible();
  await follow.click();
  await page.clock.runFor(tick * 2);
  await expect(jump).toHaveText("새 줄 2개, 맨 아래로");
  const box = await log.boundingBox();
  const button = await jump.boundingBox();
  expect(box && button).toBeTruthy();
  if (box && button) {
    expect(button.x).toBeGreaterThanOrEqual(box.x);
    expect(button.x + button.width).toBeLessThanOrEqual(box.x + box.width);
  }
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
