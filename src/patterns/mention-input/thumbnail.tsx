export default function MentionInputScene() {
  return (
    <div className="mini-mention">
      <span className="mini-mention-box">
        시안 확인
        <span className="mini-mention-slot">
          <span className="mini-mention-query">
            @<i>ㄱ</i>
          </span>
          <b className="mini-mention-done">@김민서</b>
        </span>
      </span>
      <ul className="mini-mention-list">
        <li className="mini-mention-active">
          <i>김</i>
          <b>김민서</b>
          <small>디자인 검수</small>
        </li>
        <li>
          <i>강</i>
          <b>강하늘</b>
          <small>인쇄 기장</small>
        </li>
        <li className="mini-mention-out">
          <i>박</i>
          <b>박서준</b>
          <small>재단</small>
        </li>
      </ul>
    </div>
  );
}
