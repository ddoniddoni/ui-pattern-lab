import { describe, expect, it } from "vitest";
import {
  parseFavorites,
  serializeFavorites,
} from "@/features/favorites/storage";
import { patterns } from "@/lib/catalog";
describe("즐겨찾기 저장 형식", () => {
  it("첫 방문을 빈 목록으로 복원한다", () =>
    expect(parseFavorites(null)).toEqual({ slugs: [], issue: null }));
  it.each([
    "{",
    "null",
    "[]",
    "{}",
    '{"version":1,"slugs":null}',
    '{"version":1,"slugs":["tabs",42]}',
  ])("손상된 값 %s", (value) =>
    expect(parseFavorites(value)).toEqual({ slugs: [], issue: "invalid" }),
  );
  it("알 수 없는 버전을 구분한다", () =>
    expect(parseFavorites('{"version":2,"slugs":["tabs"]}')).toEqual({
      slugs: [],
      issue: "unsupported",
    }));
  it("등록된 ready만 첫 저장 순서대로 남긴다", () => {
    const planned = patterns
      .filter((p) => p.status === "planned")
      .map((p) => p.slug);
    expect(
      parseFavorites(
        JSON.stringify({
          version: 1,
          slugs: ["toast", ...planned, "missing", "tabs", "toast"],
        }),
      ),
    ).toEqual({ slugs: ["toast", "tabs"], issue: null });
  });
  it("실제 저장 형식을 다시 읽는다", () =>
    expect(
      parseFavorites(serializeFavorites(["modal-dialog", "tabs"])).slugs,
    ).toEqual(["modal-dialog", "tabs"]));
});
