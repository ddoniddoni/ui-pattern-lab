export default function DiffViewerScene() {
  return (
    <div className="mini-diff">
      <div className="mini-diff-head">
        <b>메뉴판 시안 비교</b>
        <span className="mini-diff-count">
          <i data-kind="add">+3</i>
          <i data-kind="del">−2</i>
        </span>
      </div>
      <div className="mini-diff-grid">
        <span className="mini-diff-label">2차 시안</span>
        <span className="mini-diff-label">3차 시안</span>
        <span className="mini-diff-row">커피</span>
        <span className="mini-diff-row">커피</span>
        <span className="mini-diff-row" data-kind="del">
          아메리카노 <del>4,500</del>원
        </span>
        <span className="mini-diff-row" data-kind="add">
          아메리카노 <ins>4,800</ins>원
        </span>
        <span className="mini-diff-row" data-kind="del">
          <del>바닐라</del> 라테
        </span>
        <span className="mini-diff-row" data-kind="add">
          <ins>흑당</ins> 라테
        </span>
        <span className="mini-diff-row" data-kind="empty" />
        <span className="mini-diff-row" data-kind="add">
          말차 라테
        </span>
        <span className="mini-diff-row">콜드브루</span>
        <span className="mini-diff-row">콜드브루</span>
      </div>
    </div>
  );
}
