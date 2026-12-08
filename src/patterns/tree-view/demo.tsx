"use client";

import { Printer } from "lucide-react";
import { useState } from "react";
import { TreeView, type TreeNode } from "./component";

type Item = {
  id: string;
  label: string;
  kb?: number;
  children?: readonly Item[];
};

// 예제 작업 폴더. 용량은 KB 단위이고 실제 파일은 없다.
const folders: readonly Item[] = [
  {
    id: "cafe",
    label: "한빛 카페 리뉴얼",
    children: [
      {
        id: "menu",
        label: "메뉴판",
        children: [
          { id: "menu-front", label: "메뉴판_앞면.pdf", kb: 3277 },
          { id: "menu-back", label: "메뉴판_뒷면.pdf", kb: 2970 },
        ],
      },
      { id: "coupon", label: "쿠폰 도장 카드.ai", kb: 860 },
      {
        id: "poster",
        label: "매장 포스터",
        children: [
          {
            id: "draft",
            label: "시안",
            children: [
              { id: "poster-a", label: "포스터_A안.png", kb: 12698 },
              { id: "poster-b", label: "포스터_B안.png", kb: 12083 },
            ],
          },
          {
            id: "poster-final",
            label: "포스터_최종_A2_세로형_재단선포함.pdf",
            kb: 19046,
          },
        ],
      },
    ],
  },
  {
    id: "fair",
    label: "봄 북페어",
    children: [
      { id: "leaflet", label: "리플릿_3단접지.pdf", kb: 4198 },
      { id: "banner", label: "부스 현수막.pdf", kb: 24576 },
      {
        id: "badge",
        label: "명찰",
        children: [
          { id: "badge-staff", label: "명찰_스태프.pdf", kb: 640 },
          { id: "badge-author", label: "명찰_작가.pdf", kb: 720 },
        ],
      },
    ],
  },
  { id: "order", label: "작업 지시서.pdf", kb: 180 },
];

function formatSize(kb: number) {
  if (kb < 1024) return `${kb}KB`;
  return `${Math.round((kb / 1024) * 10) / 10}MB`;
}

function countFiles(item: Item): number {
  return item.children
    ? item.children.reduce((sum, child) => sum + countFiles(child), 0)
    : 1;
}

function toNode(item: Item): TreeNode {
  if (!item.children) {
    return { id: item.id, label: item.label, detail: formatSize(item.kb ?? 0) };
  }
  return {
    id: item.id,
    label: item.label,
    detail: `파일 ${countFiles(item)}개`,
    children: item.children.map(toNode),
  };
}

function collectSizes(items: readonly Item[], map = new Map<string, number>()) {
  for (const item of items) {
    if (item.children) collectSizes(item.children, map);
    else map.set(item.id, item.kb ?? 0);
  }
  return map;
}

const nodes = folders.map(toNode);
const sizes = collectSizes(folders);

export default function TreeViewDemo() {
  const [expanded, setExpanded] = useState<string[]>(["cafe"]);
  const [selected, setSelected] = useState<string[]>(["coupon"]);
  const [requested, setRequested] = useState(false);
  const count = selected.length;
  const total = selected.reduce((sum, id) => sum + (sizes.get(id) ?? 0), 0);
  const size = formatSize(total);

  const status = requested
    ? count
      ? `파일 ${count}개를 출력 대기에 올렸어요.`
      : "출력할 파일을 먼저 골라 주세요."
    : count
      ? `파일 ${count}개, ${size}를 골랐어요.`
      : "출력할 파일을 골라 주세요.";

  return (
    <section className="demo-surface tree-scene">
      <div className="tree-card">
        <p className="tree-eyebrow">골목 인쇄소 작업실</p>
        <h2>출력할 파일 고르기</h2>
        <p className="tree-lead">
          폴더를 고르면 안에 든 파일을 모두 고릅니다. 방향키로 이동하고 Space로
          고르고 Enter로 펼쳐 보세요.
        </p>
        <TreeView
          label="작업 폴더"
          nodes={nodes}
          expanded={expanded}
          onExpandedChange={setExpanded}
          selectable
          selected={selected}
          onSelectedChange={(next) => {
            setSelected(next);
            setRequested(false);
          }}
        />
        <div className="tree-total">
          <p>
            <span>고른 파일</span>
            <b>{count}개</b>
          </p>
          <p>
            <span>용량 합계</span>
            <b>{size}</b>
          </p>
        </div>
        <p className="tree-status" aria-live="polite">
          {status}
        </p>
        <button
          type="button"
          className="tree-print"
          onClick={() => setRequested(true)}
        >
          <Printer size={17} aria-hidden />
          출력 요청
        </button>
        <small className="tree-note">
          예제라서 실제로 출력하거나 파일을 올리지 않아요.
        </small>
      </div>
    </section>
  );
}
