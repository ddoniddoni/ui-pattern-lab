import { FileImage, FileText, MousePointer2 } from "lucide-react";

export default function ContextMenuScene() {
  return (
    <div className="mini-context">
      <span className="mini-context-files">
        <span className="mini-context-row">
          <FileText />
          <b>책방_명함.pdf</b>
        </span>
        <span className="mini-context-row mini-context-target">
          <FileImage />
          <b>골목_엽서.png</b>
        </span>
        <span className="mini-context-row">
          <FileText />
          <b>장터_포스터.pdf</b>
        </span>
      </span>
      <span className="mini-context-menu">
        <i>이름 바꾸기</i>
        <i className="mini-context-hover">복제</i>
        <i className="mini-context-on">출력 대기열에 넣기</i>
        <i className="mini-context-danger">삭제</i>
      </span>
      <MousePointer2 className="mini-context-cursor" />
    </div>
  );
}
