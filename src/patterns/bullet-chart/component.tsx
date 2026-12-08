"use client";

import {
  useEffect,
  useId,
  useReducer,
  type CSSProperties,
  type Dispatch,
} from "react";
import "./bullet-chart.css";

export type BulletRow = {
  /** 줄 이름. 줄마다 달라야 한다. */
  name: string;
  value: number;
  /** 0보다 커야 한다. */
  target: number;
  /** 부족과 보통, 보통과 좋음을 나누는 두 경계 */
  bands: readonly [number, number];
  unit: string;
  /** 이 줄의 막대 끝 값. 없으면 컴포넌트의 max를 쓴다. */
  max?: number;
};

/** kind가 "gap"이면 목표까지 남은 양이나 넘은 양을 적는다. */
export type BulletFormat = (
  value: number,
  row: BulletRow,
  kind: "value" | "gap",
) => string;

type Props = {
  label: string;
  rows: readonly BulletRow[];
  formatValue?: BulletFormat;
  /** 모든 줄이 같은 범위를 쓸 때의 막대 끝 값 */
  max?: number;
};

const bandNames = ["부족", "보통", "좋음"] as const;
const bandKeys = ["poor", "fair", "good"] as const;

function defaultFormat(value: number, row: BulletRow, kind: "value" | "gap") {
  const unit = kind === "gap" && row.unit === "%" ? "%p" : row.unit;
  const amount = value.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
  return `${amount}${unit}`;
}

function scaleTop(row: BulletRow, max?: number) {
  const top =
    row.max ?? max ?? Math.max(row.value, row.target, row.bands[1]) * 1.2;
  return top > 0 ? top : 1;
}

function bandOf(row: BulletRow) {
  if (row.value >= row.bands[1]) return 2;
  return row.value >= row.bands[0] ? 1 : 0;
}

// 소수 계산 오차를 먼저 지우고 내림해 아직 못 채운 목표를 100%로 적지 않는다.
function percentOfTarget(row: BulletRow) {
  return Math.floor(Math.round((row.value / row.target) * 10000) / 100);
}

function statusOf(row: BulletRow, format: BulletFormat) {
  const target = format(row.target, row, "value");
  const gap = format(Math.abs(row.target - row.value), row, "gap");
  if (row.value === row.target) {
    return {
      state: "met",
      main: "목표를 채웠어요",
      sub: "남은 양이 없어요",
      spoken: `목표 ${target} 달성`,
    } as const;
  }
  const percent = percentOfTarget(row);
  if (row.value > row.target) {
    const over = Math.max(1, percent - 100);
    return {
      state: "over",
      main: `목표를 ${over}% 넘었어요`,
      sub: `목표보다 ${gap} 많아요`,
      spoken: `목표 ${target}보다 ${over}% 높음`,
    } as const;
  }
  return {
    state: "under",
    main: `목표의 ${percent}%`,
    sub: `${gap} 남았어요`,
    spoken: `목표 ${target}의 ${percent}%`,
  } as const;
}

function rangeText(row: BulletRow, band: number, format: BulletFormat) {
  const low = format(row.bands[0], row, "value");
  const high = format(row.bands[1], row, "value");
  return [`${low} 미만`, `${low} 이상 ${high} 미만`, `${high} 이상`][band];
}

function ratio(value: number, top: number) {
  return Math.min(1, Math.max(0, value / top));
}

type TipState = {
  hovered: string | null;
  focused: string | null;
  recent: "hover" | "focus";
  dismissed: boolean;
};

type TipAction =
  { type: "hover" | "focus"; name: string | null } | { type: "dismiss" };

const closedTip: TipState = {
  hovered: null,
  focused: null,
  recent: "hover",
  dismissed: false,
};

// 마우스와 초점 중 나중에 움직인 쪽의 줄을 보여 준다.
// 줄을 떠날 때는 Escape로 닫은 상태를 그대로 둔다.
function tipReducer(state: TipState, action: TipAction): TipState {
  if (action.type === "dismiss") return { ...state, dismissed: true };
  const next =
    action.type === "hover"
      ? { hovered: action.name }
      : { focused: action.name };
  return {
    ...state,
    ...next,
    recent: action.type,
    dismissed: action.name === null ? state.dismissed : false,
  };
}

function shownName(state: TipState) {
  if (state.dismissed) return null;
  return state.recent === "focus"
    ? (state.focused ?? state.hovered)
    : (state.hovered ?? state.focused);
}

type RowProps = {
  row: BulletRow;
  index: number;
  baseId: string;
  max?: number;
  format: BulletFormat;
  open: boolean;
  dispatch: Dispatch<TipAction>;
};

function BulletRowItem({
  row,
  index,
  baseId,
  max,
  format,
  open,
  dispatch,
}: RowProps) {
  const top = scaleTop(row, max);
  const band = bandOf(row);
  const status = statusOf(row, format);
  const value = format(row.value, row, "value");
  const nameId = `${baseId}-name-${index}`;
  const tipId = `${baseId}-tip-${index}`;
  const style = {
    "--v": ratio(row.value, top),
    "--t": ratio(row.target, top),
    "--a": ratio(row.bands[0], top),
    "--b": ratio(row.bands[1], top),
    "--i": index,
  } as CSSProperties;

  return (
    <li
      className="bullet-row"
      onMouseEnter={() => dispatch({ type: "hover", name: row.name })}
      onMouseLeave={() => dispatch({ type: "hover", name: null })}
    >
      <div
        role="meter"
        tabIndex={0}
        className="bullet-meter"
        aria-labelledby={nameId}
        aria-describedby={tipId}
        aria-valuemin={0}
        aria-valuemax={top}
        aria-valuenow={Math.min(Math.max(row.value, 0), top)}
        aria-valuetext={`${row.name} ${value}, ${status.spoken}, ${bandNames[band]} 구간`}
        data-state={status.state}
        style={style}
        onFocus={() => dispatch({ type: "focus", name: row.name })}
        onBlur={() => dispatch({ type: "focus", name: null })}
      >
        <span className="bullet-name" id={nameId}>
          {row.name}
        </span>
        <span className="bullet-track" aria-hidden>
          <span className="bullet-bar" />
          <span className="bullet-target" />
        </span>
        <span className="bullet-status">
          <span className="bullet-status-main">{status.main}</span>
          <span className="bullet-status-sub">{status.sub}</span>
        </span>
      </div>
      <span role="tooltip" id={tipId} className="bullet-tip" hidden={!open}>
        실적 {value}, 목표 {format(row.target, row, "value")}.{" "}
        <strong>{bandNames[band]} 구간</strong>은 {rangeText(row, band, format)}
        이에요.
      </span>
    </li>
  );
}

export function BulletChart({
  label,
  rows,
  formatValue = defaultFormat,
  max,
}: Props) {
  const baseId = useId();
  const [tip, dispatch] = useReducer(tipReducer, closedTip);
  const shown = shownName(tip);

  useEffect(() => {
    if (shown === null) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") dispatch({ type: "dismiss" });
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shown]);

  return (
    <div className="bullet-chart">
      <ul
        className="bullet-rows"
        aria-label={label}
        aria-describedby={`${baseId}-hint`}
      >
        {rows.map((row, index) => (
          <BulletRowItem
            key={row.name}
            row={row}
            index={index}
            baseId={baseId}
            max={max}
            format={formatValue}
            open={shown === row.name}
            dispatch={dispatch}
          />
        ))}
      </ul>
      <ul className="bullet-legend" aria-label="범례">
        {bandNames.map((name, index) => (
          <li key={name}>
            <span
              className="bullet-key"
              data-band={bandKeys[index]}
              aria-hidden
            />
            {name} 구간
          </li>
        ))}
        <li>
          <span className="bullet-key-bar" aria-hidden />
          실적
        </li>
        <li>
          <span className="bullet-key-target" aria-hidden />
          목표
        </li>
      </ul>
      <p className="bullet-hint" id={`${baseId}-hint`}>
        줄에 마우스를 올리거나 Tab으로 옮기면 실적, 목표, 구간 설명이 나와요.
        Escape로 닫을 수 있어요.
      </p>
    </div>
  );
}
