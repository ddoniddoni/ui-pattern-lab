import { test, expect } from "@playwright/test";
import { FAVORITES_KEY } from "@/features/favorites/storage";

test("저장 직후 새로고침해도 대기 중인 변경을 복원한다", async ({ page }) => {
  await page.goto("/patterns/tabs");
  // Keep the asynchronous writer queued until the document is replaced.
  await page.evaluate(
    (key) =>
      new Promise<void>((acquired) => {
        void navigator.locks.request(key, () => {
          acquired();
          return new Promise<void>(() => {});
        });
      }),
    FAVORITES_KEY,
  );
  const button = page.getByRole("button", { name: "탭 즐겨찾기", exact: true });
  await button.click();
  await page.reload();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(button).toBeEnabled();
});

test("기존 데이터 복원은 저장을 발생시키지 않고 사용자 변경만 정리해서 기록한다", async ({
  page,
}) => {
  const initial = JSON.stringify({
    version: 1,
    slugs: ["toast", "unknown", "toast", "tabs"],
  });
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: FAVORITES_KEY, value: initial },
  );
  await page.goto("/favorites");
  await expect(page.locator("article")).toHaveCount(2);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), FAVORITES_KEY),
  ).toBe(initial);
  await page.getByRole("button", { name: "토스트 즐겨찾기" }).click();
  await expect
    .poll(() =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
        FAVORITES_KEY,
      ),
    )
    .toEqual({ version: 1, slugs: ["tabs"] });
});

test("지원하지 않는 저장 버전은 보존하고 현재 목록만 바꾼다", async ({
  page,
}) => {
  const raw = '{"version":2,"slugs":["tabs"]}';
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), {
    key: FAVORITES_KEY,
    raw,
  });
  await page.goto("/");
  await expect(
    page.getByText("이 브라우저의 즐겨찾기는 다른 버전", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "탭 즐겨찾기", exact: true }).click();
  await page.getByRole("link", { name: "즐겨찾기", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(1);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), FAVORITES_KEY),
  ).toBe(raw);
});

test("손상 데이터는 안내 후 명시적인 저장으로 복구한다", async ({ page }) => {
  await page.addInitScript(
    (key) => localStorage.setItem(key, "{"),
    FAVORITES_KEY,
  );
  await page.goto("/");
  await expect(
    page.getByText("즐겨찾기 데이터가 손상되어", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "탭 즐겨찾기", exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate((key) => localStorage.getItem(key), FAVORITES_KEY),
    )
    .toBe(JSON.stringify({ version: 1, slugs: ["tabs"] }));
  await expect(
    page.getByText("즐겨찾기 데이터가 손상되어", { exact: false }),
  ).toHaveCount(0);
});

test("저장 실패 시 메모리 상태를 유지하고 다시 시도하면 저장한다", async ({
  page,
}) => {
  await page.addInitScript((key) => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, value) {
      if (k === key) {
        Storage.prototype.setItem = original;
        throw new DOMException("저장 공간 부족", "QuotaExceededError");
      }
      return original.call(this, k, value);
    };
  }, FAVORITES_KEY);
  await page.goto("/patterns/toast");
  await page.getByRole("button", { name: "토스트 즐겨찾기" }).click();
  await expect(
    page.getByText("즐겨찾기를 브라우저에 저장하지 못했습니다.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "즐겨찾기", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByRole("button", { name: "다시 시도" }).click();
  await expect
    .poll(() =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key) ?? "null")?.slugs,
        FAVORITES_KEY,
      ),
    )
    .toEqual(["toast"]);
  await page.reload();
  await expect(page.locator("article")).toHaveCount(1);
});

test("저장소 읽기가 막혀도 탐색과 메모리 저장은 작동한다", async ({ page }) => {
  await page.addInitScript((key) => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k) {
      if (k === key) throw new DOMException("차단", "SecurityError");
      return original.call(this, k);
    };
  }, FAVORITES_KEY);
  await page.goto("/");
  await expect(
    page.getByText("브라우저 저장소를 읽을 수 없습니다.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "탭 즐겨찾기", exact: true }).click();
  await page.getByRole("link", { name: "즐겨찾기", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "탭", exact: true }),
  ).toBeVisible();
});
