"use client";

import { Minus, Plus, RotateCcw, TriangleAlert } from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import "./image-cropper.css";

export type CropValue = {
  /** 틀 가운데에 놓인 사진 지점의 가로 위치(%) */
  x: number;
  /** 틀 가운데에 놓인 사진 지점의 세로 위치(%) */
  y: number;
  /** 사진이 틀을 꼭 채우는 크기를 1로 본 배율 */
  zoom: number;
};

export type CropImage = {
  /** 사진 설명. 화면 읽기 도구가 읽는다. */
  alt: string;
  /** 원본 사진의 가로 나누기 세로 */
  aspect: number;
} & ({ src: string } | { render: () => ReactNode });

type Props = {
  label: string;
  image: CropImage;
  /** 자르는 틀의 가로 나누기 세로 */
  aspect: number;
  value: CropValue;
  onChange: (value: CropValue) => void;
  minZoom?: number;
  maxZoom?: number;
  /** '처음 위치로'가 돌아갈 값. 기본은 가운데와 가장 작은 배율 */
  resetValue?: CropValue;
  /** 틀 안에 원형 안내선을 함께 그린다 */
  round?: boolean;
  hint?: string;
};

type PreviewProps = {
  image: CropImage;
  aspect: number;
  value: CropValue;
  className?: string;
};

type Limits = { min: number; max: number };
/** 배율 1에서 사진이 틀보다 몇 배 큰지. 한쪽은 늘 1이다. */
type Fit = { width: number; height: number };
type Point = { x: number; y: number };
type Anchor = { center: Point; distance: number };
type Gesture = {
  start: CropValue;
  anchor: Anchor;
  frame: DOMRect;
  /** 이 제스처에서 마지막으로 정한 값 */
  last: CropValue;
};
type Notice = "edge" | "max" | "min";
type Kind = "move" | "zoom";

const moveKeys = new Map<string, Point>([
  ["ArrowLeft", { x: -1, y: 0 }],
  ["ArrowRight", { x: 1, y: 0 }],
  ["ArrowUp", { x: 0, y: -1 }],
  ["ArrowDown", { x: 0, y: 1 }],
]);
const zoomKeys = new Map([
  ["+", 1],
  ["=", 1],
  ["-", -1],
  ["_", -1],
]);
const sliderKeys = new Map([
  ["ArrowRight", 0.1],
  ["ArrowUp", 0.1],
  ["ArrowLeft", -0.1],
  ["ArrowDown", -0.1],
  ["PageUp", 0.5],
  ["PageDown", -0.5],
]);
const zoomStep = 0.1;
// 위치와 배율을 다 바꾼 뒤 이만큼 멈추면 한 번만 읽어 준다.
const announceDelay = 700;

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function zoomText(zoom: number) {
  return `${zoom.toFixed(1)}배`;
}

function valueTextOf({ x, y, zoom }: CropValue) {
  return `가로 ${Math.round(x)}%, 세로 ${Math.round(y)}%, ${zoomText(zoom)}`;
}

function fitOf(imageAspect: number, frameAspect: number): Fit {
  const ratio = imageAspect / frameAspect;
  return ratio >= 1
    ? { width: ratio, height: 1 }
    : { width: 1, height: 1 / ratio };
}

/** 틀을 통해 보이는 사진의 비율(0~1) */
function spanOf(fit: Fit, zoom: number): Point {
  return { x: 1 / (fit.width * zoom), y: 1 / (fit.height * zoom) };
}

/** 틀 가운데 지점이 갈 수 있는 범위(%). 이 안이면 틀에 빈 곳이 없다. */
function rangeOf(span: number) {
  // 부동소수 오차로 37.5%가 37.51%로 올라가지 않게 아주 작은 값을 빼고 올린다.
  const low = Math.ceil(span * 5000 - 1e-6) / 100;
  return [low, 100 - low] as const;
}

function settle(next: CropValue, fit: Fit, limits: Limits): CropValue {
  const zoom = round2(clamp(next.zoom, limits.min, limits.max));
  const span = spanOf(fit, zoom);
  const [left, right] = rangeOf(span.x);
  const [top, bottom] = rangeOf(span.y);
  return {
    x: clamp(round2(next.x), left, right),
    y: clamp(round2(next.y), top, bottom),
    zoom,
  };
}

// 배율을 줄이면 위치가 저절로 안쪽으로 당겨지므로 확대에는 배율 한계만 알린다.
function noticeOf(
  raw: CropValue,
  done: CropValue,
  kind: Kind,
  limits: Limits,
): Notice | undefined {
  if (raw.zoom > limits.max + 0.001) return "max";
  if (raw.zoom < limits.min - 0.001) return "min";
  if (kind === "zoom") return undefined;
  const cut =
    Math.abs(raw.x - done.x) > 0.01 || Math.abs(raw.y - done.y) > 0.01;
  return cut ? "edge" : undefined;
}

/** 틀 가운데를 0으로 본 화면 위치. 틀 크기에 대한 비율이다. */
function offsetOf(point: Point, frame: DOMRect): Point {
  return {
    x: (point.x - frame.left) / frame.width - 0.5,
    y: (point.y - frame.top) / frame.height - 0.5,
  };
}

/** 화면의 한 점 아래에 있는 사진 지점을 그대로 둔 채 배율을 바꾼다. */
function zoomAround(from: CropValue, zoom: number, at: Point, fit: Fit) {
  const before = spanOf(fit, from.zoom);
  const after = spanOf(fit, zoom);
  return {
    x: from.x + at.x * (before.x - after.x) * 100,
    y: from.y + at.y * (before.y - after.y) * 100,
  };
}

function anchorOf(points: Map<number, Point>): Anchor | null {
  const [first, second] = [...points.values()];
  if (!first) return null;
  if (!second) return { center: first, distance: 0 };
  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.hypot(first.x - second.x, first.y - second.y),
  };
}

// 한 손가락은 처음 잡은 사진 지점이 손가락을 따라오게 하고, 두 손가락은
// 벌린 만큼 확대하며 가운데를 따라오게 한다. zoom에는 한계 전 값을 담는다.
function gestureValue(
  gesture: Gesture,
  now: Anchor,
  fit: Fit,
  limits: Limits,
): CropValue {
  const { start, anchor, frame } = gesture;
  const pinch = anchor.distance > 0 && now.distance > 0;
  const raw = pinch
    ? (start.zoom * now.distance) / anchor.distance
    : start.zoom;
  const zoom = clamp(raw, limits.min, limits.max);
  const from = offsetOf(anchor.center, frame);
  const to = offsetOf(now.center, frame);
  const before = spanOf(fit, start.zoom);
  const after = spanOf(fit, zoom);
  return {
    x: start.x + (from.x * before.x - to.x * after.x) * 100,
    y: start.y + (from.y * before.y - to.y * after.y) * 100,
    zoom: raw,
  };
}

function sameValue(a: CropValue, b: CropValue) {
  return a.x === b.x && a.y === b.y && a.zoom === b.zoom;
}

function PhotoLayer({
  image,
  value,
  fit,
}: {
  image: CropImage;
  value: CropValue;
  fit: Fit;
}) {
  const style: CSSProperties = {
    width: `${round2(fit.width * value.zoom * 100)}%`,
    height: `${round2(fit.height * value.zoom * 100)}%`,
    transform: `translate(${-value.x}%, ${-value.y}%)`,
  };
  if ("src" in image) {
    style.backgroundImage = `url("${image.src}")`;
  }
  return (
    <div className="crop-photo" style={style} aria-hidden="true">
      {"render" in image && image.render()}
    </div>
  );
}

/** 같은 값으로 자른 결과만 그리는 작은 화면. 파일을 만들지 않는다. */
export function CropPreview({ image, aspect, value, className }: PreviewProps) {
  return (
    <div
      className={className ? `crop-preview ${className}` : "crop-preview"}
      style={{ aspectRatio: aspect }}
      aria-hidden="true"
    >
      <PhotoLayer
        image={image}
        value={value}
        fit={fitOf(image.aspect, aspect)}
      />
    </div>
  );
}

function ZoomControls({
  id,
  value,
  limits,
  onZoom,
  onSlide,
  onReset,
}: {
  id: string;
  value: CropValue;
  limits: Limits;
  onZoom: (delta: number) => void;
  onSlide: (zoom: number) => void;
  onReset: () => void;
}) {
  function onSliderKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const delta = sliderKeys.get(event.key);
    if (delta === undefined) return;
    event.preventDefault();
    onZoom(delta);
  }

  return (
    <div className="cropper-controls">
      <div className="cropper-zoom-head">
        <label htmlFor={id} className="cropper-zoom-label">
          확대 배율
        </label>
        <span className="cropper-zoom-value" aria-hidden="true">
          {zoomText(value.zoom)}
        </span>
        <button type="button" className="cropper-reset" onClick={onReset}>
          <RotateCcw aria-hidden />
          처음 위치로
        </button>
      </div>
      <div className="cropper-zoom-row">
        <button
          type="button"
          className="cropper-step"
          aria-label="사진 축소"
          onClick={() => onZoom(-zoomStep)}
        >
          <Minus aria-hidden />
        </button>
        <input
          id={id}
          className="cropper-range"
          type="range"
          min={limits.min}
          max={limits.max}
          step={0.01}
          value={value.zoom}
          aria-valuetext={zoomText(value.zoom)}
          onChange={(event) => onSlide(event.currentTarget.valueAsNumber)}
          onKeyDown={onSliderKeyDown}
        />
        <button
          type="button"
          className="cropper-step"
          aria-label="사진 확대"
          onClick={() => onZoom(zoomStep)}
        >
          <Plus aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function ImageCropper({
  label,
  image,
  aspect,
  value,
  onChange,
  minZoom = 1,
  maxZoom = 3,
  resetValue,
  round = false,
  hint,
}: Props) {
  const id = useId();
  const helpId = `${id}-help`;
  const messageId = `${id}-message`;
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const points = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState<Notice>();
  const limits: Limits = { min: minZoom, max: maxZoom };
  const fit = fitOf(image.aspect, aspect);
  const valueText = valueTextOf(value);
  const [spoken, setSpoken] = useState(valueText);

  const messages: Record<Notice, string> = {
    edge: "더 옮기면 빈 곳이 생겨요",
    max: `최대 ${zoomText(maxZoom)}까지 확대해요`,
    min:
      minZoom <= 1
        ? "더 줄이면 빈 곳이 생겨요"
        : `최소 ${zoomText(minZoom)}까지 줄여요`,
  };

  function commit(raw: CropValue, kind: Kind, from: CropValue = value) {
    const next = settle(raw, fit, limits);
    setNotice(noticeOf(raw, next, kind, limits));
    if (!sameValue(next, from)) onChange(next);
    return next;
  }

  function zoomTo(raw: number, at: Point = { x: 0, y: 0 }) {
    const zoom = clamp(raw, limits.min, limits.max);
    commit({ ...zoomAround(value, zoom, at, fit), zoom: raw }, "zoom");
  }

  function zoomBy(delta: number) {
    zoomTo(Math.round((value.zoom + delta) * 10) / 10);
  }

  function reset() {
    setNotice(undefined);
    const next = settle(
      resetValue ?? { x: 50, y: 50, zoom: minZoom },
      fit,
      limits,
    );
    if (!sameValue(next, value)) onChange(next);
  }

  // 손가락이 늘거나 줄 때마다 지금 값과 손가락 위치에서 다시 시작한다.
  function rebase(start: CropValue) {
    const anchor = anchorOf(points.current);
    const box = frame.current?.getBoundingClientRect();
    gesture.current =
      anchor && box ? { start, anchor, frame: box, last: start } : null;
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (points.current.size >= 2) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    points.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    rebase(gesture.current?.last ?? value);
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || !points.current.has(event.pointerId)) return;
    points.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const now = anchorOf(points.current);
    if (!now) return;
    const kind = points.current.size > 1 ? "zoom" : "move";
    const raw = gestureValue(active, now, fit, limits);
    // 손가락 수가 바뀌면 방금 정한 값에서 이어 간다.
    gesture.current = { ...active, last: commit(raw, kind, active.last) };
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (!points.current.delete(event.pointerId)) return;
    rebase(gesture.current?.last ?? value);
    if (points.current.size === 0) setDragging(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const move = moveKeys.get(event.key);
    if (move) {
      event.preventDefault();
      // 사진이 누른 방향으로 움직이므로 틀 가운데 지점은 반대로 간다.
      const step = event.shiftKey ? 10 : 1;
      commit(
        { ...value, x: value.x - move.x * step, y: value.y - move.y * step },
        "move",
      );
      return;
    }
    const zoom = zoomKeys.get(event.key);
    if (zoom === undefined) return;
    event.preventDefault();
    zoomBy(zoom * zoomStep);
  }

  // 휠과 트랙패드 확대는 사진 영역 안에서만 받고 페이지 스크롤을 막는다.
  const onWheel = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();
    const box = frame.current?.getBoundingClientRect();
    if (!box) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    const speed = event.ctrlKey ? 0.01 : 0.002;
    const raw = value.zoom * Math.exp(-event.deltaY * unit * speed);
    zoomTo(raw, offsetOf({ x: event.clientX, y: event.clientY }, box));
  });

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => onWheel(event);
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setSpoken(valueText), announceDelay);
    return () => window.clearTimeout(timer);
  }, [valueText]);

  return (
    <div
      className="cropper"
      data-dragging={dragging || undefined}
      style={{ "--crop-aspect": aspect } as CSSProperties}
    >
      <div
        ref={stage}
        className="cropper-stage"
        role="group"
        tabIndex={0}
        aria-roledescription="사진 자르기 영역"
        aria-label={`${label}, ${valueText}`}
        aria-describedby={`${helpId} ${messageId}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onLostPointerCapture={onPointerEnd}
        onKeyDown={onKeyDown}
      >
        <div
          ref={frame}
          className="cropper-frame"
          data-round={round || undefined}
        >
          <PhotoLayer image={image} value={value} fit={fit} />
          <span className="cropper-guide" aria-hidden="true" />
        </div>
      </div>
      <p id={helpId} className="sr-only">
        {image.alt}. 숫자는 틀 가운데에 놓인 사진 지점이에요. 방향키로 사진을
        1%씩, Shift와 함께 누르면 10%씩 옮기고 +와 -로 확대해요.
      </p>
      <ZoomControls
        id={`${id}-zoom`}
        value={value}
        limits={limits}
        onZoom={zoomBy}
        onSlide={(zoom) => zoomTo(zoom)}
        onReset={reset}
      />
      <p
        id={messageId}
        className="cropper-message"
        data-tone={notice ? "warning" : "hint"}
        aria-live="polite"
      >
        {notice && <TriangleAlert size={16} strokeWidth={2.2} aria-hidden />}
        {notice ? messages[notice] : hint}
      </p>
      <p className="sr-only" aria-live="polite">
        {spoken}
      </p>
    </div>
  );
}
