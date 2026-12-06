"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { ConfirmDialog } from "./component";

export default function ModalDemo() {
  const [archived, setArchived] = useState(false);
  return (
    <div className="demo-surface">
      <div className="sample-note">
        <div className="note-top">
          <span className="note-symbol">
            <FileText size={20} aria-hidden />
          </span>
          <span role="status" className="note-status">
            {archived ? "보관됨" : "작성 중"}
          </span>
        </div>
        <h2>주간 회의 노트</h2>
        <p>다음 회의에서 논의할 내용을 정리한 샘플 문서입니다.</p>
        <ConfirmDialog
          triggerLabel={archived ? "보관 해제하기" : "노트 보관하기"}
          title={archived ? "노트를 다시 꺼낼까요?" : "노트를 보관할까요?"}
          description={
            archived
              ? "노트가 작성 중 상태로 돌아갑니다."
              : "보관한 노트는 언제든 다시 꺼낼 수 있어요."
          }
          confirmLabel={archived ? "보관 해제" : "보관"}
          onConfirm={() => setArchived(!archived)}
        />
      </div>
    </div>
  );
}
