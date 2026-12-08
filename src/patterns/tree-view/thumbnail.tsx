import {
  Check,
  ChevronRight,
  FileImage,
  FolderOpen,
  Minus,
} from "lucide-react";

const files = [
  { name: "포스터_A안.png", checked: true },
  { name: "포스터_B안.png", checked: true },
  { name: "포스터_최종.pdf", checked: false },
];

export default function TreeViewScene() {
  return (
    <div className="mini-tree">
      <span className="mini-tree-row">
        <ChevronRight className="mini-tree-caret" />
        <i className="mini-tree-check" data-on>
          <Minus />
        </i>
        <FolderOpen className="mini-tree-folder" />
        <b>매장 포스터</b>
      </span>
      <span className="mini-tree-files">
        {files.map((file) => (
          <span key={file.name} className="mini-tree-row">
            <i className="mini-tree-check" data-on={file.checked || undefined}>
              {file.checked && <Check />}
            </i>
            <FileImage />
            <em>{file.name}</em>
          </span>
        ))}
      </span>
      <small className="mini-tree-total">파일 2개, 24.2MB</small>
    </div>
  );
}
