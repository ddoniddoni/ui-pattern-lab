import { Command, Search } from "lucide-react";

export default function CommandPaletteScene() {
  return (
    <div className="mini-palette">
      <span className="mini-palette-search">
        <Search />
        <span className="mini-palette-query">
          <i>ㅇ</i>
          <i>ㅅ</i>
        </span>
        <kbd className="mini-palette-key">
          <Command />K
        </kbd>
      </span>
      <ul className="mini-palette-list">
        <li className="mini-palette-active">
          <b>인</b>
          <b>쇄</b> 시작
        </li>
        <li>
          <b>인</b>
          <b>쇄</b> 완료로 표시
        </li>
        <li className="mini-palette-out-late">
          작<b>업</b> 목록 보기 전환
        </li>
        <li className="mini-palette-out-early">주문 검색</li>
      </ul>
    </div>
  );
}
