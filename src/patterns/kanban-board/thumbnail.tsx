import { GripVertical } from "lucide-react";

export default function KanbanBoardScene() {
  return (
    <div className="mini-kanban">
      <div className="mini-kanban-col">
        <b>접수</b>
        <i />
        <i />
      </div>
      <div className="mini-kanban-col">
        <b>인쇄 중</b>
        <i />
        <span className="mini-kanban-slot">
          <i className="mini-kanban-moving">
            <GripVertical />
          </i>
        </span>
      </div>
      <div className="mini-kanban-col">
        <b>완료</b>
        <i />
      </div>
    </div>
  );
}
