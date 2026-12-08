export default function TagInputScene() {
  return (
    <div className="mini-tag">
      <b>후기 키워드</b>
      <span className="mini-tag-box">
        <span className="mini-tag-chips">
          <i>조용함</i>
          <i>별 보기</i>
          <i className="mini-tag-new">장작</i>
        </span>
        <span className="mini-tag-draft">
          <em>장작</em>
        </span>
      </span>
      <small>Enter나 쉼표로 추가해요</small>
    </div>
  );
}
