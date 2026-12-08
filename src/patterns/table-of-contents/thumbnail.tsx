const sections = ["체크인", "객실", "식사", "산책"];

export default function TableOfContentsScene() {
  return (
    <div className="mini-toc">
      <div className="mini-toc-list">
        <i className="mini-toc-marker" />
        {sections.map((title) => (
          <span key={title}>{title}</span>
        ))}
      </div>
      <div className="mini-toc-page">
        <i className="mini-toc-bar" />
        <div className="mini-toc-doc">
          {sections.map((title) => (
            <span key={title}>
              <b>{title}</b>
              <i />
              <i />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
