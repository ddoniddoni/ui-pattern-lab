import "server-only";
import type { ReadySlug } from "./index";
type Comparison = {
  slug: string;
  title: string;
  summary: string;
  patterns: readonly [ReadySlug, ReadySlug];
  criteria: readonly { question: string; answers: readonly [string, string] }[];
};
export const comparisons = [
  {
    slug: "modal-dialog-drawer",
    title: "모달과 드로어",
    summary:
      "같은 노트에서 보관을 결정할 때와 목록의 보기 설정을 바꿀 때, 필요한 작업 공간을 비교합니다.",
    patterns: ["modal-dialog", "drawer"],
    criteria: [
      {
        question: "무엇을 끝내야 하나요?",
        answers: [
          "노트 한 건의 보관 여부를 결정합니다.",
          "여러 보기 설정을 바꾸며 목록을 정리합니다.",
        ],
      },
      {
        question: "배경과 닫기는 어떻게 다루나요?",
        answers: [
          "결정할 동안 배경을 잠급니다. 취소와 Escape는 노트를 그대로 둡니다.",
          "이 예제는 모달형 옆 패널입니다. 배경은 잠기고 닫기와 Escape 뒤에도 변경한 설정이 유지됩니다.",
        ],
      },
    ],
  },
  {
    slug: "select-combobox",
    title: "셀렉트와 콤보박스",
    summary:
      "같은 공간 예약에서 후보를 직접 고르는 방법과 이름 일부를 입력해 찾는 방법을 체험합니다.",
    patterns: ["select", "combobox"],
    criteria: [
      {
        question: "후보를 어떻게 찾나요?",
        answers: [
          "짧은 전체 목록을 열고 원하는 공간을 직접 선택합니다.",
          "‘기록’처럼 이름 일부를 입력해 후보를 줄입니다.",
        ],
      },
      {
        question: "선택은 언제 확정되나요?",
        answers: [
          "브라우저의 기본 선택 동작으로 하나의 값이 반영됩니다.",
          "후보를 누르거나 방향키로 이동한 뒤 Enter를 눌러 확정합니다.",
        ],
      },
    ],
  },
  {
    slug: "skeleton-loading-button",
    title: "스켈레톤과 로딩 버튼",
    summary:
      "노트를 불러오는 동안의 빈자리와 원고를 저장하는 동안의 버튼이 각각 어떤 기다림을 설명하는지 살펴봅니다.",
    patterns: ["skeleton", "loading-button"],
    criteria: [
      {
        question: "무엇을 기다리나요?",
        answers: [
          "목록 데이터가 도착해 뼈대를 실제 노트로 채우기를 기다립니다.",
          "사용자가 시작한 한 번의 저장 요청이 끝나기를 기다립니다.",
        ],
      },
      {
        question: "어디에 결과를 표시하나요?",
        answers: [
          "대기하던 목록 자리에 완성된 콘텐츠를 보여 줍니다.",
          "버튼에서 중복 실행을 막고 곁에 성공 또는 재시도 안내를 표시합니다. 한 화면에 두 패턴을 함께 쓸 수 있습니다.",
        ],
      },
    ],
  },
  {
    slug: "checkbox-radio",
    title: "체크박스와 라디오 그룹",
    summary:
      "작은 인쇄소에서 소책자 한 권을 만듭니다. 함께 넣을 인쇄물은 여러 개, 제본 방식은 하나만 골라 보세요.",
    patterns: ["checkbox-group", "radio-group"],
    criteria: [
      {
        question: "몇 가지를 고를 수 있나요?",
        answers: [
          "엽서와 책갈피를 함께 넣거나 모두 빼고 책만 포장할 수 있습니다.",
          "중철에서 무선 제본으로 바꾸면 이전 선택이 자동으로 풀립니다. 항상 한 가지가 선택됩니다.",
        ],
      },
      {
        question: "키보드로 선택을 어떻게 바꾸나요?",
        answers: [
          "Tab으로 항목을 옮기고 Space로 각각 선택합니다. 전체 선택에서 모든 항목을 한 번에 바꿀 수도 있습니다.",
          "Tab으로 그룹에 들어가면 현재 선택에 초점이 놓입니다. 방향키로 다른 제본 방식을 고릅니다.",
        ],
      },
    ],
  },
] as const satisfies readonly Comparison[];
