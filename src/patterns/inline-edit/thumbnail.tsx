import { Check, CircleCheck, Pencil } from "lucide-react";

export default function InlineEditScene() {
  return (
    <div className="mini-account mini-inline-edit">
      <b>주문 이름</b>
      <span className="mini-inline-edit-stage">
        <span className="mini-inline-edit-old">
          <em>시안 2차 포스터</em>
          <i className="mini-inline-edit-pen">
            <Pencil />
          </i>
        </span>
        <span className="mini-inline-edit-input">
          <em>시안 3차 포스터</em>
          <i className="mini-inline-edit-caret" />
          <i className="mini-inline-edit-save">
            <Check />
          </i>
        </span>
        <span className="mini-inline-edit-new">
          <em>시안 3차 포스터</em>
          <i className="mini-inline-edit-pen">
            <Pencil />
          </i>
        </span>
      </span>
      <small className="mini-inline-edit-ok">
        <CircleCheck />
        저장했어요
      </small>
    </div>
  );
}
