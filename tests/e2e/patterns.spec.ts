import { test, expect } from "@playwright/test";

test("스크립트가 준비된 뒤 첫 신청부터 입력 오류를 안내한다", async ({
  page,
}) => {
  const scripts = Promise.withResolvers<void>();
  await page.route("**/_next/static/**", async (route) => {
    if (route.request().resourceType() === "script") await scripts.promise;
    await route.continue();
  });
  const submit = page.getByRole("button", { name: "참가 신청" });
  try {
    await page.goto("/demos/form-validation", { waitUntil: "commit" });
    await expect(page.getByRole("status")).toHaveText("데모를 불러오는 중…");
    await expect(submit).toBeHidden();
  } finally {
    scripts.resolve();
  }
  await submit.click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "입력 오류 2개",
  );
  await expect(page.getByLabel(/참가자 이름/)).toBeFocused();
});

test("드로어는 포커스를 가두고 닫은 뒤 목록 설정을 유지한다", async ({
  page,
}) => {
  await page.goto("/patterns/drawer");
  const demo = page.frameLocator('iframe[title="드로어 실행 데모"]');
  const trigger = demo.getByRole("button", { name: "보기 설정" });
  await trigger.click();
  const close = demo.getByRole("button", { name: "닫기" });
  await expect(close).toBeFocused();
  await close.press("Shift+Tab");
  const option = demo.getByRole("checkbox");
  await expect(option).toBeFocused();
  await option.uncheck();
  await option.press("Tab");
  await expect(close).toBeFocused();
  await close.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(demo.getByText("오늘 수정")).toHaveCount(0);
});

test("팝오버 선택, 바깥 클릭과 Escape 및 툴팁의 포인터와 키보드", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/demos/popover");
  const trigger = page.getByRole("button", { name: "라벨 색상" });
  await trigger.click();
  const color = page.getByRole("button", { name: "보라" });
  await expect(color).toBeInViewport();
  await color.click();
  await expect(page.getByRole("status")).toContainText("보라");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("heading", { name: "회의 노트 라벨" }).click();
  await expect(color).toBeHidden();
  await trigger.click();
  await trigger.press("Escape");
  await expect(color).toBeHidden();
  await page.goto("/demos/tooltip");
  const pin = page.getByRole("button", { name: "상단 고정" });
  await pin.hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.mouse.move(0, 0);
  await pin.focus();
  await expect(page.getByRole("tooltip")).toHaveText("목록 맨 위에 표시합니다");
  await pin.press("Space");
  await expect(pin).toHaveAttribute("aria-pressed", "true");
});

test("아코디언은 독립적으로 펼치고 접는다", async ({ page }) => {
  await page.goto("/demos/accordion");
  const first = page.getByRole("button", { name: "방문 전 준비물" });
  await first.press("Enter");
  await page.getByRole("button", { name: "오시는 길" }).click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await first.press("Space");
  await expect(page.getByText(/노트와 필기구/)).toBeHidden();
  await expect(page.getByText(/시민 도서관/)).toBeVisible();
});

test("공간 예약 비교는 각 데모의 선택과 초기화를 분리한다", async ({
  page,
}) => {
  await page.goto("/compare/select-combobox");
  const left = page.getByRole("region", { name: "셀렉트", exact: true }),
    right = page.getByRole("region", { name: "콤보박스", exact: true });
  const select = left.getByLabel("작업 공간");
  await select.selectOption("열람실");
  await left.getByLabel("선택 잠금").check();
  await expect(select).toBeDisabled();
  const combo = right.getByRole("combobox");
  await combo.fill("기록");
  await combo.press("ArrowDown");
  await combo.press("ArrowDown");
  await combo.press("Enter");
  await expect(right.getByRole("status")).toContainText("디지털 기록실");
  await left.getByRole("button", { name: "초기화" }).click();
  await expect(select).toHaveValue("기록실");
  await expect(combo).toHaveValue("디지털 기록실");
  await combo.fill("없는공간");
  await expect(right.getByText("일치하는 공간이 없습니다.")).toBeVisible();
  await combo.press("Escape");
  await expect(right.getByRole("listbox")).toHaveCount(0);
  await right.getByRole("button", { name: "지우기" }).click();
  await expect(right.getByRole("option")).toHaveCount(6);
});

test("필수 입력과 신청 단계에서 오류를 확인하고 수정한다", async ({ page }) => {
  await page.goto("/demos/text-field");
  const title = page.getByLabel(/노트 제목/);
  await title.fill("가");
  await title.press("Tab");
  await expect(title).toHaveAccessibleDescription(/2자 이상 입력해 주세요/);
  await title.fill("답사");
  await expect(title).toHaveAttribute("aria-invalid", "false");
  await page.getByLabel("입력 잠금").check();
  await expect(title).toBeDisabled();
  await page.goto("/demos/form-validation");
  const send = page.getByRole("button", { name: "참가 신청" });
  await send.click();
  const name = page.getByLabel(/참가자 이름/),
    email = page.getByLabel(/이메일/);
  await expect(name).toBeFocused();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("2개");
  await name.fill("다온");
  await send.click();
  await expect(email).toBeFocused();
  await email.fill("reader@example.test");
  await send.click();
  await expect(page.getByRole("status")).toContainText("다온");
});

test("표지 선택은 형식과 5 MiB 경계를 검사하고 같은 파일 재선택과 드롭을 처리한다", async ({
  page,
}) => {
  await page.goto("/demos/file-upload");
  const input = page.getByLabel("표지 이미지 선택");
  await input.setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("notes"),
  });
  await expect(page.getByRole("main").getByRole("alert")).toContainText("PNG");
  await input.setInputFiles({
    name: "large.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "5 MiB",
  );
  const file = {
    name: "cover.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(5 * 1024 * 1024),
  };
  await input.setInputFiles(file);
  await expect(page.getByText(/cover.png/)).toContainText("5,242,880");
  await page.getByRole("button", { name: "제거" }).click();
  await expect(input).toBeFocused();
  await input.setInputFiles(file);
  await expect(page.getByText(/cover.png/)).toBeVisible();
  const transfer = await page.evaluateHandle(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(["image"], "dropped.jpg", { type: "image/jpeg" }));
    return dt;
  });
  await input.dispatchEvent("drop", { dataTransfer: transfer });
  await expect(page.getByText(/dropped.jpg/)).toBeVisible();
  await transfer.dispose();
});

test("대기 비교에서 저장 실패를 재시도하고 목록을 다시 불러온다", async ({
  page,
}) => {
  await page.goto("/compare/skeleton-loading-button");
  const list = page.getByRole("region", { name: "스켈레톤", exact: true }),
    save = page.getByRole("region", { name: "로딩 버튼", exact: true });
  await expect(list.getByText("답사 기록", { exact: false })).toBeVisible();
  await list.getByRole("button", { name: "다시 불러오기" }).click();
  await expect(list.locator("[aria-busy=true]")).toBeVisible();
  await save.getByRole("checkbox").check();
  await save.getByRole("button", { name: "초안 저장" }).click();
  await expect(save.getByRole("button", { name: "저장 중…" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await save.getByRole("button", { name: "다시 시도" }).click();
  await expect(save.getByRole("status")).toHaveText("초안을 저장했습니다.");
  await expect(list.getByText(/워크숍 정리/)).toBeVisible();
});

test("빈 상태의 두 행동과 복사 실패 시 원문 선택", async ({
  page,
  context,
}) => {
  await page.goto("/demos/empty-state");
  await page.getByRole("button", { name: "샘플 노트 추가" }).click();
  await page.getByRole("searchbox").fill("없는자료");
  await expect(
    page.getByRole("heading", { name: "찾은 노트가 없습니다" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "검색어 지우기" }).click();
  await expect(page.getByText("종이 견본")).toBeVisible();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/demos/copy-button");
  const copy = page.getByRole("button", { name: "자료 번호 복사" });
  await copy.press("Enter");
  await expect(page.getByRole("status")).toHaveText("복사했습니다.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "ARCHIVE-042",
  );
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw new Error("차단");
        },
      },
      configurable: true,
    }),
  );
  await copy.click();
  const raw = page.getByLabel("복사용 원문");
  await raw.focus();
  await expect(raw).toHaveValue("ARCHIVE-042");
  expect(
    await raw.evaluate((el) => (el as HTMLTextAreaElement).selectionEnd),
  ).toBe(11);
});

test("페이지 경계와 브레드크럼의 실제 상하위 이동", async ({ page }) => {
  await page.goto("/demos/pagination");
  await expect(page.getByRole("button", { name: "이전" })).toBeDisabled();
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByRole("button", { name: "2페이지" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.getByRole("button", { name: "6페이지" }).click();
  await expect(page.getByRole("button", { name: "다음" })).toBeDisabled();
  await expect(page.getByRole("status")).toContainText("26–30");
  await page.goto("/demos/breadcrumb");
  await page.getByRole("link", { name: "자료실" }).click();
  await expect(
    page.getByRole("heading", { name: "자료실", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "시각 기록 열기" }).click();
  await expect(page).toHaveURL(/level=1/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "시각 기록", exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(page.locator("[aria-current=page]")).toHaveText("자료실");
});

test("자료 정렬과 다중 조건의 AND 및 전체 해제", async ({ page }) => {
  await page.goto("/demos/data-table");
  await expect(page.getByRole("row")).toHaveCount(13);
  await page.getByRole("button", { name: /쪽수/ }).click();
  await expect(
    page.getByRole("columnheader", { name: /쪽수/ }),
  ).toHaveAttribute("aria-sort", "ascending");
  const numbers = await page.locator("tbody td").allTextContents();
  expect(numbers.map(Number)).toEqual(
    numbers.map(Number).sort((a, b) => a - b),
  );
  await page.getByRole("button", { name: /쪽수/ }).click();
  await expect(
    page.getByRole("columnheader", { name: /쪽수/ }),
  ).toHaveAttribute("aria-sort", "descending");
  await page.getByRole("button", { name: /자료명/ }).click();
  await expect(
    page.getByRole("columnheader", { name: /자료명/ }),
  ).toHaveAttribute("aria-sort", "ascending");
  await page.getByRole("searchbox").fill("없음");
  await expect(page.getByRole("cell", { name: /조건에 맞는/ })).toBeVisible();
  await page.goto("/demos/filter-chips");
  await page.getByRole("button", { name: "인쇄" }).click();
  await page.getByRole("button", { name: "공개" }).click();
  await expect(page.getByRole("listitem")).toHaveText(["종이 견본"]);
  await page.getByRole("button", { name: "사진" }).click();
  await expect(page.getByRole("status")).toHaveText("검색 결과 0건");
  await page.getByRole("button", { name: "모두 해제" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(4);
});
test("모달과 드로어 비교의 각 프레임은 초기화 범위를 유지한다", async ({
  page,
}) => {
  await page.goto("/compare/modal-dialog-drawer");
  const modal = page.frameLocator('iframe[title="모달 다이얼로그 실행 데모"]');
  const drawer = page.frameLocator('iframe[title="드로어 실행 데모"]');
  await modal.getByRole("button", { name: "노트 보관하기" }).click();
  await modal.getByRole("button", { name: "보관", exact: true }).click();
  await drawer.getByRole("button", { name: "보기 설정" }).click();
  await drawer.getByRole("checkbox").uncheck();
  await drawer.getByRole("button", { name: "닫기" }).click();
  await page
    .getByRole("region", { name: "드로어", exact: true })
    .getByRole("button", { name: "초기화" })
    .click();
  await expect(drawer.getByText("오늘 수정")).toBeVisible();
  await expect(modal.getByRole("status")).toHaveText("보관됨");
});
