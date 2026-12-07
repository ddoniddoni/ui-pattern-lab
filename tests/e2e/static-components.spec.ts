import { expect, test } from "@playwright/test";
import { groupsByKind } from "@/lib/catalog";

const staticCount = groupsByKind.static.reduce(
  (sum, group) => sum + group.items.length,
  0,
);

test("작은 화면에서 모든 정적 분류를 보고 자정을 넘는 도시별 회의 시각을 확인한다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/?kind=static");
  const filters = page.getByRole("group", { name: "분류 필터" });
  const schedule = filters.getByRole("button", { name: "일정과 시간" });
  const operations = filters.getByRole("button", { name: "운영 현황" });
  await expect(schedule).toBeEnabled();
  await expect(operations).toBeInViewport({ ratio: 1 });
  await operations.click();
  await expect(page.getByRole("article")).toHaveCount(3);
  await expect(
    page.getByRole("link", { name: "서비스 가동 이력", exact: true }),
  ).toBeVisible();
  await schedule.click();
  await expect(page.getByRole("article")).toHaveCount(3);
  await page.getByRole("link", { name: "시간대 비교", exact: true }).click();
  const locations = page.locator(".static-preview dl");
  await expect(locations.locator("dd")).toHaveText([
    /12월 7일\s*09:30/,
    /12월 7일\s*00:30/,
    /12월 6일\s*19:30/,
    /12월 6일\s*16:30/,
  ]);
});

test("정적 분류와 검색을 복원하고 유형을 전환하면 분류만 초기화한다", async ({
  page,
}) => {
  await page.goto("/?ref=library");
  const kinds = page.getByRole("group", { name: "컴포넌트 유형" });
  const filters = page.getByRole("group", { name: "분류 필터" });
  const search = page.getByRole("searchbox");
  await kinds.getByRole("button", { name: /정적/ }).click();
  await expect(page.locator(".pattern-group")).toHaveCount(
    groupsByKind.static.length,
  );
  await expect(page.getByRole("article")).toHaveCount(staticCount);
  await filters.getByRole("button", { name: "문서와 이력" }).click();
  await expect(page.getByRole("article")).toHaveCount(3);
  await search.fill("청구서");
  await search.press("Enter");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page).toHaveURL(/q=/);
  await page.reload();
  await expect(search).toHaveValue("청구서");
  await expect(
    filters.getByRole("button", { name: "문서와 이력" }),
  ).toHaveAttribute("aria-pressed", "true");
  await kinds.getByRole("button", { name: /인터랙티브/ }).click();
  await expect(page.getByText("검색 결과가 없습니다")).toBeVisible();
  expect(new URL(page.url()).searchParams.has("category")).toBe(false);
  await page.goBack();
  await expect(
    page.getByRole("link", { name: "청구 명세서", exact: true }),
  ).toBeVisible();
  const params = new URL(page.url()).searchParams;
  expect(Object.fromEntries(params)).toEqual({
    kind: "static",
    category: "records",
    q: "청구서",
    ref: "library",
  });
  await page.goto("/?kind=static&category=input&ref=library");
  await expect(page).toHaveURL(/\?kind=static&ref=library$/);
});

test("정적 썸네일과 상세 예제는 테마를 따르고 즐겨찾기에서 다시 열 수 있다", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/?kind=static");
  const site = page.getByLabel("사이트 테마");
  await site.selectOption("light");
  const card = page.getByRole("article").filter({
    has: page.getByRole("link", { name: "지표 카드", exact: true }),
  });
  const thumbnail = card.locator(".metric-card");
  await expect(thumbnail).toBeVisible();
  const light = await thumbnail.evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  await site.selectOption("dark");
  await expect(thumbnail).not.toHaveCSS("background-color", light);
  await card.getByRole("button", { name: "지표 카드 즐겨찾기" }).click();
  await page.getByRole("link", { name: "즐겨찾기", exact: true }).click();
  await page.getByRole("link", { name: "지표 카드", exact: true }).click();
  const preview = page.locator(".static-preview");
  await expect(preview).toHaveCSS("color-scheme", "dark");
  await expect(preview.locator("button,input,select,a")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "초기화" })).toHaveCount(0);
  await page.getByRole("button", { name: "라이트", exact: true }).click();
  await expect(preview).toHaveCSS("color-scheme", "light");
  await expect(site).toHaveValue("dark");
  await expect(
    page.getByRole("link", { name: /새 창에서 보기/ }),
  ).toHaveAttribute("href", "/demos/metric-card?theme=light");
  await page.getByRole("link", { name: "목록으로 돌아가기" }).click();
  await expect(page).toHaveURL(/\?kind=static#metrics$/);
  await expect(page.getByRole("article")).toHaveCount(staticCount);
});
