import { test, expect } from "@playwright/test";
import { FAVORITES_KEY } from "@/features/favorites/storage";

test("검색 중 목차와 상단 분류는 같은 결과를 가리키고 입력 직후 상세에 들어갔다 돌아올 수 있다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?q=패널");
  const filters = page.getByRole("group", { name: "분류 필터" });
  const nav = page.getByRole("navigation", { name: "검색 결과 분류" });
  await nav.getByRole("button", { name: /콘텐츠 전환/ }).click();
  await expect(
    filters.getByRole("button", { name: "콘텐츠 전환" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("link", { name: "탭", exact: true }),
  ).toBeVisible();
  await filters.getByRole("button", { name: "오버레이" }).click();
  await expect(nav.getByRole("button", { name: /오버레이/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const input = page.getByRole("searchbox");
  await input.fill("포커스");
  await page
    .getByRole("link", { name: "모달 다이얼로그", exact: true })
    .click();
  await expect(page).toHaveURL(/\/patterns\/modal-dialog$/);
  await page.goBack();
  await expect(input).toHaveValue("포커스");
  await expect
    .poll(() => new URL(page.url()).searchParams.get("category"))
    .toBe("overlay");
});

test("검색과 분류를 복원하고 상세에서 저장한 패턴을 즐겨찾기에서 해제한다", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByRole("searchbox", { name: "패턴 검색" });
  await expect(input).toBeEnabled();
  await page.keyboard.press("/");
  await expect(input).toBeFocused();
  await input.fill("MODAL_dialog");
  await expect(
    page.getByRole("link", { name: "모달 다이얼로그", exact: true }),
  ).toBeVisible();
  await expect(page.locator("article mark").first()).toHaveText("Modal dialog");
  await expect
    .poll(() => new URL(page.url()).searchParams.get("q"))
    .toBe("MODAL_dialog");
  const filters = page.getByRole("group", { name: "분류 필터" });
  await filters.getByRole("button", { name: "오버레이" }).click();
  await expect
    .poll(() => new URL(page.url()).searchParams.get("category"))
    .toBe("overlay");
  await page.reload();
  await expect(input).toHaveValue("MODAL_dialog");
  await expect(
    filters.getByRole("button", { name: "오버레이" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("link", { name: "모달 다이얼로그", exact: true })
    .click();
  const bookmark = page.getByRole("button", {
    name: "모달 다이얼로그 즐겨찾기",
  });
  await expect(page).toHaveURL(/\/patterns\/modal-dialog$/);
  await bookmark.click();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(() =>
      page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key) ?? "null")?.slugs,
        FAVORITES_KEY,
      ),
    )
    .toEqual(["modal-dialog"]);
  await page.reload();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "즐겨찾기", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "즐겨찾기", exact: true }),
  ).toBeVisible();
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  await bookmark.click();
  await expect(page.getByRole("link", { name: "패턴 탐색하기" })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/patterns\/modal-dialog$/);
  await expect(bookmark).toHaveAttribute("aria-pressed", "false");
  await page.goBack();
  await expect(input).toHaveValue("MODAL_dialog");
  await expect(
    filters.getByRole("button", { name: "오버레이" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(
    filters.getByRole("button", { name: "전체", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(input).toHaveValue("MODAL_dialog");
});

test("모바일 직접 주소에서 빈 결과를 복구하고 입력 중 히스토리 이동을 우선한다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/?q=대화상자&category=feedback");
  const input = page.getByRole("searchbox");
  await expect(input).toHaveValue("대화상자");
  await page.getByRole("button", { name: "전체 분류에서 보기" }).click();
  await expect(
    page
      .locator("article", { hasText: "Modal dialog" })
      .locator("mark")
      .filter({ hasText: "대화상자" }),
  ).toBeVisible();
  await expect
    .poll(() => new URL(page.url()).searchParams.has("category"))
    .toBe(false);
  await input.fill("바꾸는중");
  await page.evaluate(() => history.back());
  await expect(input).toHaveValue("대화상자");
  await expect(
    page.getByRole("heading", { name: "검색 결과가 없습니다" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "검색어 지우기" }).click();
  await expect
    .poll(() => new URL(page.url()).searchParams.has("q"))
    .toBe(false);
  await expect(
    page.getByRole("link", { name: "즐겨찾기", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/?q=&category=unknown&ref=test");
  await expect.poll(() => new URL(page.url()).search).toBe("?ref=test");
});

test("한글 조합이 끝난 뒤 URL에 기록하고 입력 안의 슬래시를 보존한다", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByRole("searchbox");
  await expect(input).toBeEnabled();
  await input.click();
  await expect(input).toBeFocused();
  await input.dispatchEvent("compositionstart");
  await input.fill("토스");
  await input.press("Enter");
  // The debounce must have elapsed while composition is still active.
  await page.waitForTimeout(300);
  expect(new URL(page.url()).searchParams.has("q")).toBe(false);
  await input.fill("토스트");
  await input.dispatchEvent("compositionend", { data: "토스트" });
  await expect
    .poll(() => new URL(page.url()).searchParams.get("q"))
    .toBe("토스트");
  await input.press("/");
  await expect(input).toHaveValue("토스트/");
});

test("카드의 저장 버튼은 상세 이동과 독립적이며 두 탭이 기존 저장값을 보존한다", async ({
  page,
  context,
}) => {
  const second = await context.newPage();
  await Promise.all([page.goto("/"), second.goto("/")]);
  await Promise.all([
    page.getByRole("button", { name: "탭 즐겨찾기", exact: true }).click(),
    second
      .getByRole("button", { name: "토스트 즐겨찾기", exact: true })
      .click(),
  ]);
  await expect(
    page.getByRole("button", { name: "토스트 즐겨찾기", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    second.getByRole("button", { name: "탭 즐겨찾기", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(new URL(page.url()).pathname).toBe("/");
  await page.getByRole("link", { name: "즐겨찾기", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(2);
  await second.close();
});
