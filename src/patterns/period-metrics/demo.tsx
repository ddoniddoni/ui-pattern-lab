"use client";

import { useState } from "react";
import { lodgeMetrics, lodgePeriods, type LodgePeriod } from "./booking-stats";
import { PeriodMetrics, type PeriodMetric } from "./component";

// 소수 첫째 자리까지 보여 줄 지표. 세어 가는 동안에도 자릿수가 같게 둔다.
const decimals = new Set(["nights", "cancel"]);

function formatValue(value: number, metric: PeriodMetric) {
  if (metric.id === "revenue")
    return `${Math.round(value / 10000).toLocaleString("ko-KR")}만 원`;
  const digits = decimals.has(metric.id) ? 1 : 0;
  const number = value.toLocaleString("ko-KR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return number + metric.unit;
}

export default function PeriodMetricsDemo() {
  const [period, setPeriod] = useState<LodgePeriod>("week");

  return (
    <section className="demo-surface pm-scene">
      <div className="pm-panel">
        <div className="pm-intro">
          <p className="pm-eyebrow">물안개 산장</p>
          <h2>예약 지표</h2>
          <p className="pm-lead">
            12월 8일 18시까지 들어온 예약이에요. 매출과 평균 숙박일에는 취소한
            예약을 넣지 않았어요.
          </p>
        </div>
        <PeriodMetrics
          label="기간"
          periods={lodgePeriods}
          period={period}
          onPeriodChange={setPeriod}
          metrics={lodgeMetrics}
          formatValue={formatValue}
        />
        <small className="pm-note">예제라서 실제 예약 자료가 아니에요.</small>
      </div>
    </section>
  );
}
