import { expect, test } from "@playwright/test";

test("실행 데모는 부모의 문서와 저장소에 접근할 수 없다", async ({ page }) => {
  await page.goto("/compare/modal-dialog-drawer");
  for (const name of ["모달 다이얼로그", "드로어"]) {
    const frame = page.frameLocator('iframe[title="' + name + ' 실행 데모"]');
    const surface = frame.locator(".demo-surface");
    await surface.scrollIntoViewIfNeeded();
    await expect(surface).toBeVisible();
    const access = await surface.evaluate(async () => {
      await document.fonts.ready;
      function blocked(read: () => unknown) {
        try {
          read();
          return false;
        } catch (error) {
          return (
            error instanceof DOMException && error.name === "SecurityError"
          );
        }
      }
      return {
        parent: blocked(() => window.parent.document),
        storage: blocked(() => window.localStorage),
        loadedFont: Array.from(document.fonts).some(
          (font) =>
            font.family.toLowerCase() === "pretendard" &&
            font.status === "loaded",
        ),
      };
    });
    expect(access).toEqual({ parent: true, storage: true, loadedFont: true });
  }
  await expect(page.getByText("데모를 불러오는 중…")).toHaveCount(0);
});

test("비교 화면에서 한쪽 로딩이 실패해도 다른 데모와 재시도가 작동한다", async ({
  page,
}) => {
  await page.route(
    "**/demos/modal-dialog",
    (route) =>
      route.fulfill({
        status: 503,
        contentType: "text/html",
        body: "<p>일시 중단</p>",
      }),
    { times: 1 },
  );
  await page.goto("/compare/modal-dialog-drawer");
  const modal = page.getByRole("region", {
    name: "모달 다이얼로그",
    exact: true,
  });
  const drawer = page.frameLocator('iframe[title="드로어 실행 데모"]');
  await drawer.getByRole("button", { name: "보기 설정" }).click();
  await drawer.getByRole("checkbox").uncheck();
  await drawer.getByRole("button", { name: "닫기" }).click();
  // A sibling shares the same opaque origin, but cannot mark this frame ready.
  await drawer.locator("body").evaluate(() => {
    window.parent.postMessage(
      { type: "ui-pattern-lab:demo-ready", path: "/demos/modal-dialog" },
      window.location.origin,
    );
  });
  const retry = modal.getByRole("button", { name: "다시 시도" });
  await expect(retry).toBeVisible({ timeout: 16000 });
  await retry.click();
  await modal
    .frameLocator("iframe")
    .getByRole("button", { name: "노트 보관하기" })
    .click();
  await expect(
    modal.frameLocator("iframe").getByRole("button", { name: "취소" }),
  ).toBeFocused();
  await expect(drawer.getByText("오늘 수정")).toHaveCount(0);
});
