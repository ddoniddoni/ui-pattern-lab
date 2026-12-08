"use client";

import { useState } from "react";
import { DiffViewer, type DiffMode } from "./component";

// 예제 시안 문구. 실제 카페 메뉴나 가격이 아니다.
const draft2 = [
  "느린 오후 카페 메뉴",
  "커피",
  "아메리카노 4,500원",
  "카페라테 5,000원",
  "바닐라 라테 5,500원",
  "콜드브루 5,500원",
  "아인슈페너 6,000원",
  "차와 음료",
  "유자차 5,000원",
  "캐모마일 5,000원",
  "레몬에이드 5,500원",
  "자몽에이드 5,500원",
  "딸기 우유 6,000원",
  "디저트",
  "버터 스콘 3,500원",
  "당근 케이크 6,000원",
  "바스크 치즈케이크 6,500원",
  "오늘의 쿠키 2,500원",
  "안내",
  "모든 음료는 따뜻하게 또는 차갑게 고를 수 있어요.",
  "디카페인 원두로 바꾸면 500원이 더해져요.",
  "개인 컵을 가져오면 300원을 할인해 드려요.",
  "영업시간 오전 10시부터 오후 9시까지",
  "매주 월요일은 쉬어요.",
].join("\n");

const draft3 = [
  "느린 오후 카페 메뉴",
  "커피",
  "아메리카노 4,800원",
  "카페라테 5,300원",
  "흑당 라테 5,800원",
  "말차 라테 6,000원",
  "콜드브루 5,500원",
  "아인슈페너 6,000원",
  "차와 음료",
  "유자차 5,000원",
  "캐모마일 5,000원",
  "레몬에이드 5,500원",
  "자몽에이드 5,500원",
  "딸기 우유 6,000원",
  "디저트",
  "버터 스콘 3,500원",
  "당근 케이크 6,000원",
  "바스크 치즈케이크 6,500원",
  "오늘의 쿠키 2,500원",
  "안내",
  "모든 음료는 따뜻하게 또는 차갑게 고를 수 있어요.",
  "디카페인 원두로 바꾸면 500원이 더해져요.",
  "영업시간 오전 10시부터 오후 8시까지",
  "매주 월요일은 쉬어요.",
  "12월 24일과 25일은 오후 6시에 문을 닫아요.",
].join("\n");

export default function DiffViewerDemo() {
  const [mode, setMode] = useState<DiffMode>("split");

  return (
    <section className="demo-surface diff-scene">
      <div className="diff-card">
        <div className="diff-card-head">
          <p className="diff-eyebrow">골목 인쇄소</p>
          <h2>카페 메뉴판 시안 비교</h2>
          <p className="diff-lead">
            느린 오후 카페 메뉴판의 2차 시안과 3차 시안 문구를 비교해요. 가격과
            메뉴 이름이 바뀐 낱말은 진하게 칠해져요.
          </p>
        </div>
        <DiffViewer
          label="메뉴판 2차 시안과 3차 시안 비교"
          before={draft2}
          after={draft3}
          labels={{ before: "2차 시안", after: "3차 시안" }}
          mode={mode}
          onModeChange={setMode}
          context={2}
        />
        <small className="diff-card-note">
          예제라서 실제 시안 파일을 고치거나 보내지 않아요.
        </small>
      </div>
    </section>
  );
}
