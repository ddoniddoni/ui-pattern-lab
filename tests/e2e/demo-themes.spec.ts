import { test, expect } from "@playwright/test";

test("핀 아이콘과 이름이 한 줄에 있고 테마를 바꿔도 고정 상태를 유지한다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/patterns/tooltip");
  const pin = page.getByRole("button", { name: "상단 고정" });
  const site = page.getByLabel("사이트 테마");
  await site.selectOption("dark");
  const light = page.getByRole("button", { name: "라이트", exact: true });
  await expect(pin).toHaveCSS("color-scheme", "dark");
  await pin.click();
  await light.click();
  await expect(pin).toHaveCSS("color-scheme", "light");
  await expect(pin).toHaveAttribute("aria-pressed", "true");
  await expect(site).toHaveValue("dark");
  await expect(
    page.getByRole("link", { name: /독립 데모 열기/ }),
  ).toHaveAttribute("href", "/demos/tooltip?theme=light");
  const aligned = await pin.evaluate((button) => {
    const icon = button.querySelector("svg")!.getBoundingClientRect();
    const text = document.createRange();
    text.selectNodeContents(button.lastChild!);
    const label = text.getBoundingClientRect();
    return (
      icon.right < label.left &&
      Math.abs(icon.top + icon.height / 2 - label.top - label.height / 2) < 3
    );
  });
  expect(aligned).toBe(true);
  await pin.focus();
  const tip = page.getByRole("tooltip");
  for (const block of ["end", "start"] as const) {
    await pin.evaluate(
      (button, edge) => button.scrollIntoView({ block: edge }),
      block,
    );
    await expect(tip).toBeInViewport({ ratio: 0.99 });
  }
});

test("비교 중 각 프레임의 테마와 열린 대화상자 상태가 독립적으로 유지된다", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/compare/modal-dialog-drawer");
  const modal = page.getByRole("region", {
    name: "모달 다이얼로그",
    exact: true,
  });
  const drawer = page.getByRole("region", { name: "드로어", exact: true });
  const left = modal.frameLocator("iframe");
  const right = drawer.frameLocator("iframe");
  await left.getByRole("button", { name: "노트 보관하기" }).click();
  await modal.getByRole("button", { name: "다크", exact: true }).click();
  await expect(left.getByRole("dialog")).toHaveCSS("color-scheme", "dark");
  await expect(right.getByRole("button", { name: "보기 설정" })).toHaveCSS(
    "color-scheme",
    "light",
  );
  await left.getByRole("button", { name: "보관", exact: true }).click();
  await modal.getByRole("button", { name: "라이트", exact: true }).click();
  await expect(left.getByRole("status")).toHaveText("보관됨");
  await drawer.getByRole("button", { name: "다크", exact: true }).click();
  await drawer.getByRole("button", { name: "초기화" }).click();
  await right.getByRole("button", { name: "보기 설정" }).click();
  await expect(right.getByRole("dialog")).toHaveCSS("color-scheme", "dark");
  await expect(left.getByRole("status")).toHaveCSS("color-scheme", "light");
});

test("독립 데모에서 테마와 탐색 위치를 주소에 함께 유지한다", async ({
  page,
}) => {
  await page.goto("/demos/breadcrumb?theme=dark");
  const library = page.getByRole("link", { name: "자료실" });
  await expect(library).toHaveCSS("color-scheme", "dark");
  await library.click();
  await page.getByRole("button", { name: "라이트", exact: true }).click();
  await page.goBack();
  await expect(library).toHaveCSS("color-scheme", "dark");
  await page.goForward();
  await expect(page.locator(".demo-surface")).toHaveCSS(
    "color-scheme",
    "light",
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "자료실", exact: true }),
  ).toHaveCSS("color-scheme", "light");
  expect(new URL(page.url()).searchParams.get("level")).toBe("0");
  expect(new URL(page.url()).searchParams.get("theme")).toBe("light");
  expect(
    await page.evaluate(() => localStorage.getItem("ui-pattern-lab-theme")),
  ).toBeNull();
});

test("좁은 화면에서도 목록 하단 조작과 표의 두 열이 무대 안에 보인다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 750 });
  for (const slug of [
    "pagination",
    "filter-chips",
    "data-table",
    "form-validation",
  ]) {
    await page.goto("/patterns/" + slug);
    if (slug === "form-validation") {
      await page.getByRole("button", { name: "참가 신청" }).click();
      await expect(page.getByText(/입력 오류 2개/)).toBeVisible();
    }
    const surface = page.locator(".demo-viewport");
    await expect(surface.locator(".lab-paper")).toBeVisible();
    const fits = await surface.evaluate((viewport) => {
      const elements = [
        viewport,
        ...viewport.querySelectorAll(
          ".demo-surface, .lab-paper, .lab-table-scroll",
        ),
      ];
      const box = viewport.getBoundingClientRect();
      return elements.every((element) => {
        const rect = element.getBoundingClientRect();
        return (
          element.scrollWidth <= element.clientWidth + 1 &&
          rect.left >= box.left - 1 &&
          rect.right <= box.right + 1 &&
          rect.top >= box.top - 1 &&
          rect.bottom <= box.bottom + 1
        );
      });
    });
    expect(fits, slug).toBe(true);
  }
});
