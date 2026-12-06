import { describe, expect, it } from "vitest";
import { searchPatterns, highlightParts } from "@/lib/catalog/search";
import { modalDialog } from "@/patterns/modal-dialog/meta";
import { drawer } from "@/patterns/drawer/meta";
import { tabs } from "@/patterns/tabs/meta";
import { toast } from "@/patterns/toast/meta";
import type { PatternMeta } from "@/lib/catalog/types";
const examples = [drawer, tabs, toast, modalDialog];
const slugs = (q: string) => searchPatterns(examples, q).map((p) => p.slug);
describe("패턴 검색", () => {
  it.each([
    [" MODAL_dialog ", ["modal-dialog"]],
    ["modal-dialog", ["modal-dialog"]],
    ["모달".normalize("NFD"), ["modal-dialog"]],
    ["대화상자", ["modal-dialog"]],
    ["dialog 확인", ["modal-dialog"]],
    ["확인 modal", ["modal-dialog"]],
    ["sideways 확인", []],
    ["패널", ["drawer", "tabs"]],
    ["다른 작업", ["modal-dialog"]],
    ["보조_작업", ["drawer"]],
    ["탐 색", ["tabs"]],
    [" -_ ", []],
    ["  ", examples.map((p) => p.slug)],
  ] as [string, string[]][])("%s", (query, expected) =>
    expect(slugs(query)).toEqual(expected),
  );
  it("정확한 이름, 접두, 정확한 별칭, 부분 이름, 부분 별칭, 요약 또는 태그 순으로 정렬한다", () => {
    const rows: PatternMeta[] = [
      { ...toast, slug: "summary", titleEn: "A", aliases: [], summary: "Note" },
      { ...toast, slug: "alias-part", titleEn: "B", aliases: ["A Note"] },
      { ...toast, slug: "name-part", titleEn: "Footnote", aliases: [] },
      { ...toast, slug: "alias-exact", titleEn: "C", aliases: ["note"] },
      { ...toast, slug: "prefix", titleEn: "Notebook", aliases: [] },
      { ...toast, slug: "exact", titleEn: "Note", aliases: [] },
    ];
    expect(searchPatterns(rows, "NOTE").map((p) => p.slug)).toEqual([
      "exact",
      "prefix",
      "alias-exact",
      "name-part",
      "alias-part",
      "summary",
    ]);
  });
  it("강조는 구분 기호와 원래 대소문자를 보존하고 겹친 범위를 합친다", () => {
    expect(highlightParts("My Modal Dialog", "MODAL_dia")).toEqual([
      { text: "My ", matched: false },
      { text: "Modal Dia", matched: true },
      { text: "log", matched: false },
    ]);
    expect(highlightParts("모달 다이얼로그", "모달 다이얼")).toEqual([
      { text: "모달 다이얼", matched: true },
      { text: "로그", matched: false },
    ]);
  });
});
