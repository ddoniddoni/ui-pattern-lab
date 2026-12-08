"use client";

import { ChartPie, Table2 } from "lucide-react";
import {
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  buildDonut,
  percentText,
  type DonutItem,
  type DonutSlice,
} from "./donut-geometry";
import "./donut-chart.css";

export type { DonutItem };

type Props = {
  label: string;
  items: readonly DonutItem[];
  /** 고른 조각 이름. 묶음 조각은 otherName으로 고른다. */
  selected: string | null;
  /** 고른 조각을 다시 누르면 null을 넘긴다. */
  onSelect: (name: string | null) => void;
  formatValue?: (value: number) => string;
  /** 비율의 기준 합계. 없으면 items 값의 합이다. */
  total?: number;
  /** 이 비율보다 작은 항목이 둘 이상이면 한 조각으로 묶는다. */
  groupBelow?: number;
  otherName?: string;
  /** 표로 보기의 값 열 제목 */
  valueLabel?: string;
};

type Format = (value: number) => string;
type Hover = (event: PointerEvent<Element>, name: string) => void;

const defaultFormat: Format = (value) => value.toLocaleString("ko-KR");

function targetIndex(key: string, index: number, last: number) {
  const keys: Record<string, number> = {
    ArrowUp: index - 1,
    ArrowLeft: index - 1,
    ArrowDown: index + 1,
    ArrowRight: index + 1,
    Home: 0,
    End: last,
  };
  return key in keys ? Math.min(last, Math.max(0, keys[key])) : null;
}

function sliceName(slice: DonutSlice, format: Format) {
  const percent = percentText(slice.percent, slice.value);
  const name = `${slice.name}, ${format(slice.value)}, ${percent}`;
  const count = slice.members.length;
  return count > 0 ? `${name}, ${count}개 항목 묶음` : name;
}

function statusText(slice: DonutSlice | null, total: number, format: Format) {
  if (!slice) return `고른 항목 없음, 합계 ${format(total)}`;
  const members = slice.members.map((member) => member.name).join(", ");
  const grouped = members ? `. 묶은 항목: ${members}` : "";
  return `${sliceName(slice, format)}${grouped}`;
}

function sliceStyle(slice: DonutSlice, index: number) {
  return {
    "--slice": slice.color ?? "var(--donut-other)",
    "--dx": slice.dx,
    "--dy": slice.dy,
    "--i": index,
  } as CSSProperties;
}

function Ring({
  summary,
  slices,
  selected,
  preview,
  onChoose,
  onHover,
  onLeave,
}: {
  summary: string;
  slices: readonly DonutSlice[];
  selected: string | null;
  preview: string | null;
  onChoose: (name: string) => void;
  onHover: Hover;
  onLeave: () => void;
}) {
  const stateOf = (name: string) => {
    if (name === selected) return "selected";
    return name === preview ? "preview" : undefined;
  };
  return (
    <svg
      className="donut-ring"
      viewBox="0 0 200 200"
      role="img"
      aria-label={summary}
      data-active={(selected ?? preview) !== null || undefined}
    >
      <circle className="donut-track" cx="100" cy="100" r="69" />
      {/* 조각은 마우스와 터치용이다. 키보드는 범례 버튼으로 같은 일을 한다. */}
      <g aria-hidden>
        {slices.map((slice, index) => (
          <path
            key={slice.name}
            className="donut-slice"
            d={slice.path}
            data-state={stateOf(slice.name)}
            style={sliceStyle(slice, index)}
            onClick={() => onChoose(slice.name)}
            onPointerEnter={(event) => onHover(event, slice.name)}
            onPointerLeave={onLeave}
          />
        ))}
      </g>
    </svg>
  );
}

function Center({
  slice,
  total,
  count,
  format,
  previewing,
}: {
  slice: DonutSlice | null;
  total: number;
  count: number;
  format: Format;
  previewing: boolean;
}) {
  return (
    <div
      className="donut-center"
      aria-hidden
      data-preview={previewing || undefined}
    >
      <span className="donut-center-name">{slice ? slice.name : "합계"}</span>
      <strong className="donut-center-value">
        {slice ? percentText(slice.percent, slice.value) : format(total)}
      </strong>
      <span className="donut-center-sub">
        {slice ? format(slice.value) : `${count}개 항목`}
      </span>
    </div>
  );
}

function Legend({
  label,
  hintId,
  slices,
  picked,
  hovered,
  tabbable,
  format,
  onChoose,
  onMove,
  onFocus,
  onHover,
  onLeave,
}: {
  label: string;
  hintId: string;
  slices: readonly DonutSlice[];
  picked: DonutSlice | null;
  hovered: DonutSlice | null;
  tabbable: number;
  format: Format;
  onChoose: (name: string) => void;
  onMove: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  onFocus: (name: string) => void;
  onHover: Hover;
  onLeave: () => void;
}) {
  return (
    <ul
      className="donut-legend"
      aria-label={`${label} 항목`}
      aria-describedby={hintId}
    >
      {slices.map((slice, index) => (
        <li key={slice.name}>
          <button
            type="button"
            className="donut-key"
            tabIndex={index === tabbable ? 0 : -1}
            aria-label={sliceName(slice, format)}
            aria-pressed={slice === picked}
            data-preview={(slice === hovered && slice !== picked) || undefined}
            style={sliceStyle(slice, index)}
            onClick={() => onChoose(slice.name)}
            onKeyDown={(event) => onMove(event, index)}
            onFocus={() => onFocus(slice.name)}
            onPointerEnter={(event) => onHover(event, slice.name)}
            onPointerLeave={onLeave}
          >
            <span className="donut-key-swatch" aria-hidden />
            <span className="donut-key-name">{slice.name}</span>
            <span className="donut-key-value">{format(slice.value)}</span>
            <strong className="donut-key-percent">
              {percentText(slice.percent, slice.value)}
            </strong>
          </button>
        </li>
      ))}
    </ul>
  );
}

function ViewToggle({
  view,
  onToggle,
}: {
  view: "chart" | "table";
  onToggle: () => void;
}) {
  const Icon = view === "chart" ? Table2 : ChartPie;
  return (
    <div className="donut-toolbar">
      <button type="button" className="donut-view" onClick={onToggle}>
        <Icon size={16} strokeWidth={2.2} aria-hidden />
        {view === "chart" ? "표로 보기" : "차트로 보기"}
      </button>
    </div>
  );
}

function Members({
  slice,
  below,
  format,
}: {
  slice: DonutSlice;
  below: number;
  format: Format;
}) {
  const threshold = Math.round(below * 100);
  return (
    <div className="donut-members">
      <p>
        {threshold}%보다 작은 {slice.members.length}개 항목을 {slice.name}로
        묶었어요
      </p>
      <ul aria-label={`${slice.name}에 묶은 항목`}>
        {slice.members.map((member) => (
          <li key={member.name}>
            <span>{member.name}</span>
            <span className="donut-members-value">{format(member.value)}</span>
            <strong>{percentText(member.percent, member.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DonutTable({
  label,
  slices,
  total,
  selected,
  format,
  valueLabel,
}: {
  label: string;
  slices: readonly DonutSlice[];
  total: number;
  selected: string | null;
  format: Format;
  valueLabel: string;
}) {
  // 묶음 조각 바로 아래에 묶인 항목을 들여 쓴 행으로 이어 붙인다.
  const rows = slices.flatMap((slice) => [
    { key: slice.name, group: null, current: slice.name === selected, slice },
    ...slice.members.map((member) => ({
      key: `${slice.name}/${member.name}`,
      group: slice.name,
      current: false,
      slice: member,
    })),
  ]);
  return (
    <table className="donut-table">
      <caption>
        {label}, 합계 {format(total)}
      </caption>
      <thead>
        <tr>
          <th scope="col">항목</th>
          <th scope="col">{valueLabel}</th>
          <th scope="col">비율</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={row.key}
            aria-current={row.current || undefined}
            data-member={row.group !== null || undefined}
          >
            <th scope="row">
              {row.group !== null && (
                <span className="donut-hidden">{row.group} 중 </span>
              )}
              {row.slice.name}
            </th>
            <td>{format(row.slice.value)}</td>
            <td>{percentText(row.slice.percent, row.slice.value)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">합계</th>
          <td>{format(total)}</td>
          <td>100%</td>
        </tr>
      </tfoot>
    </table>
  );
}

export function DonutChart({
  label,
  items,
  selected,
  onSelect,
  formatValue = defaultFormat,
  total,
  groupBelow = 0.03,
  otherName = "기타",
  valueLabel = "값",
}: Props) {
  const hintId = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [view, setView] = useState<"chart" | "table">("chart");
  const donut = useMemo(
    () => buildDonut(items, { total, groupBelow, otherName }),
    [items, total, groupBelow, otherName],
  );
  const { slices } = donut;
  const byName = new Map(slices.map((slice) => [slice.name, slice]));
  const picked = (selected !== null && byName.get(selected)) || null;
  const hovered = (preview !== null && byName.get(preview)) || null;
  const shown = hovered ?? picked;
  const pickedIndex = slices.findIndex((slice) => slice === picked);
  const focusIndex = slices.findIndex((slice) => slice.name === focused);
  // 고른 조각이 없으면 마지막으로 포커스를 받은 버튼이 Tab을 받는다.
  const tabbable = pickedIndex >= 0 ? pickedIndex : Math.max(focusIndex, 0);

  if (donut.total <= 0) {
    return <p className="donut-empty">{label} 집계된 값이 없어요.</p>;
  }

  const shares = slices
    .map((slice) => `${slice.name} ${percentText(slice.percent, slice.value)}`)
    .join(", ");
  const summary = `${label}, 합계 ${formatValue(donut.total)}: ${shares}`;

  function choose(name: string) {
    setPreview(null);
    onSelect(selected === name ? null : name);
  }

  function hover(event: PointerEvent<Element>, name: string) {
    if (event.pointerType !== "touch") setPreview(name);
  }

  // 선택이 포커스를 따라가므로 옮긴 버튼에 포커스를 주고 바로 고른다.
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = targetIndex(event.key, index, slices.length - 1);
    if (next === null) return;
    event.preventDefault();
    setPreview(null);
    const list = event.currentTarget.closest("ul");
    list?.querySelectorAll("button")[next]?.focus();
    if (slices[next].name !== selected) onSelect(slices[next].name);
  }

  function toggleView() {
    setPreview(null);
    setView((current) => (current === "chart" ? "table" : "chart"));
  }

  return (
    <div className="donut">
      <ViewToggle view={view} onToggle={toggleView} />
      {view === "table" ? (
        <DonutTable
          label={label}
          slices={slices}
          total={donut.total}
          selected={picked?.name ?? null}
          format={formatValue}
          valueLabel={valueLabel}
        />
      ) : (
        <div className="donut-body">
          <div className="donut-figure">
            <Ring
              summary={summary}
              slices={slices}
              selected={picked?.name ?? null}
              preview={hovered?.name ?? null}
              onChoose={choose}
              onHover={hover}
              onLeave={() => setPreview(null)}
            />
            <Center
              slice={shown}
              total={donut.total}
              count={slices.length}
              format={formatValue}
              previewing={hovered !== null && hovered !== picked}
            />
          </div>
          <div className="donut-side">
            <Legend
              label={label}
              hintId={hintId}
              slices={slices}
              picked={picked}
              hovered={hovered}
              tabbable={tabbable}
              format={formatValue}
              onChoose={choose}
              onMove={move}
              onFocus={setFocused}
              onHover={hover}
              onLeave={() => setPreview(null)}
            />
            {picked && picked.members.length > 0 && (
              <Members slice={picked} below={groupBelow} format={formatValue} />
            )}
            <p className="donut-hint" id={hintId}>
              항목을 누르거나 위아래 방향키로 옮겨 고르세요. 고른 항목을 다시
              누르면 합계로 돌아가요.
            </p>
          </div>
        </div>
      )}
      <p className="donut-hidden" role="status">
        {statusText(picked, donut.total, formatValue)}
      </p>
    </div>
  );
}
