export default function LineChartScene() {
  return (
    <div className="mini-chart">
      <strong>11월 지출</strong>
      <div className="mini-chart-plot">
        <svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden>
          <path
            className="mini-chart-area"
            d="M0,44 L20,30 L40,36 L60,18 L80,26 L100,12 L120,20 L120,60 L0,60 Z"
          />
          <path
            className="mini-chart-line"
            d="M0,44 L20,30 L40,36 L60,18 L80,26 L100,12 L120,20"
          />
        </svg>
        <span className="mini-chart-guide" />
        <span className="mini-chart-dot" />
      </div>
    </div>
  );
}
