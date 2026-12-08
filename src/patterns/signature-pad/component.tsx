"use client";

import {
  AlertTriangle,
  CircleCheck,
  CircleX,
  Eraser,
  PenLine,
  Type,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import {
  useId,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from "react";
import {
  minNameLength,
  paintSignature,
  pointFrom,
  strokeLength,
  type SignatureMode,
  type SignaturePoint,
  type SignatureStroke,
  type SignatureValue,
} from "./signature-strokes";
import "./signature-pad.css";

export type {
  SignatureMode,
  SignaturePoint,
  SignatureStroke,
  SignatureValue,
} from "./signature-strokes";

type Props = {
  label: string;
  value: SignatureValue;
  onChange: (value: SignatureValue) => void;
  mode: SignatureMode;
  onModeChange: (mode: SignatureMode) => void;
  // 획 길이 합의 최소값. 영역 너비를 1로 본 단위다.
  minLength?: number;
  error?: string;
  ref?: Ref<HTMLInputElement>;
};

type Tone = "warning" | "error" | "success" | "hint";
type Message = { tone: Tone; text: string };

type ModeOption = { value: SignatureMode; label: string; Icon: LucideIcon };

const modes: readonly ModeOption[] = [
  { value: "draw", label: "직접 그리기", Icon: PenLine },
  { value: "type", label: "이름으로 서명", Icon: Type },
];

const icons: Record<Tone, LucideIcon | null> = {
  warning: AlertTriangle,
  error: CircleX,
  success: CircleCheck,
  hint: null,
};

// 메시지는 한 줄만 보여 준다. 바로 고칠 수 있는 경고가 오류보다 앞선다.
function drawMessage(
  strokes: readonly SignatureStroke[],
  minLength: number,
  error?: string,
): Message {
  const count = strokes.length;
  if (count > 0 && strokeLength(strokes) < minLength)
    return {
      tone: "warning",
      text: "서명이 너무 짧아요. 이름을 끝까지 이어서 써 주세요.",
    };
  if (error) return { tone: "error", text: error };
  if (count > 0)
    return { tone: "success", text: `획 ${count}개로 서명했어요.` };
  return {
    tone: "hint",
    text: "마우스나 손가락으로 그려 주세요. 키보드로는 이름으로 서명하세요.",
  };
}

function typeMessage(name: string, error?: string): Message {
  const length = name.trim().length;
  if (length > 0 && length < minNameLength)
    return {
      tone: "warning",
      text: `이름을 ${minNameLength}글자 이상 입력해 주세요.`,
    };
  if (error) return { tone: "error", text: error };
  if (length > 0)
    return { tone: "success", text: "입력한 이름을 서명체로 보여 드려요." };
  return {
    tone: "hint",
    text: "그리기 어려우면 이름을 입력해 서명을 대신할 수 있어요.",
  };
}

function nextIndex(key: string, index: number) {
  const last = modes.length - 1;
  if (key === "ArrowRight" || key === "ArrowDown")
    return index === last ? 0 : index + 1;
  if (key === "ArrowLeft" || key === "ArrowUp")
    return index === 0 ? last : index - 1;
  if (key === "Home") return 0;
  if (key === "End") return last;
  return null;
}

function ModeSwitch({
  label,
  mode,
  onModeChange,
}: {
  label: string;
  mode: SignatureMode;
  onModeChange: (mode: SignatureMode) => void;
}) {
  const items = useRef<Array<HTMLButtonElement | null>>([]);

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextIndex(event.key, index);
    if (next === null) return;
    event.preventDefault();
    items.current[next]?.focus();
    if (modes[next].value !== mode) onModeChange(modes[next].value);
  }

  return (
    <div role="radiogroup" aria-label={label} className="signature-modes">
      {modes.map(({ value, label: text, Icon }, index) => {
        const checked = value === mode;
        return (
          <button
            key={value}
            ref={(node) => {
              items.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className="signature-mode"
            onClick={() => {
              if (!checked) onModeChange(value);
            }}
            onKeyDown={(event) => move(event, index)}
          >
            <Icon size={18} strokeWidth={2} aria-hidden />
            <span>{text}</span>
          </button>
        );
      })}
    </div>
  );
}

type Drawing = { id: number; points: SignaturePoint[] };

function DrawPad({
  label,
  strokes,
  onStrokes,
  describedBy,
}: {
  label: string;
  strokes: readonly SignatureStroke[];
  onStrokes: (strokes: readonly SignatureStroke[]) => void;
  describedBy: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawn = useRef(strokes);
  const drawing = useRef<Drawing | null>(null);
  const count = strokes.length;
  const empty = count === 0;
  const state = empty ? "비어 있음" : `획 ${count}개`;

  useLayoutEffect(() => {
    drawn.current = strokes;
    if (canvas.current)
      paintSignature(canvas.current, strokes, drawing.current?.points);
  }, [strokes]);

  useLayoutEffect(() => {
    const node = canvas.current;
    if (!node) return;
    // 크기가 바뀌면 캔버스 픽셀을 다시 잡고 비율 좌표로 같은 모양을 다시 그린다.
    const observer = new ResizeObserver(() =>
      paintSignature(node, drawn.current, drawing.current?.points),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0 || drawing.current) return;
    const node = event.currentTarget;
    node.setPointerCapture(event.pointerId);
    const first = pointFrom(event.nativeEvent, node.getBoundingClientRect());
    drawing.current = { id: event.pointerId, points: [first] };
    paintSignature(node, strokes, drawing.current.points);
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const current = drawing.current;
    if (!current || event.pointerId !== current.id) return;
    const node = event.currentTarget;
    const box = node.getBoundingClientRect();
    const native = event.nativeEvent;
    // 빠르게 움직일 때 합쳐진 중간 점까지 받아 선이 각지지 않게 한다.
    const merged =
      "getCoalescedEvents" in native ? native.getCoalescedEvents() : [];
    const samples = merged.length > 0 ? merged : [native];
    for (const sample of samples) current.points.push(pointFrom(sample, box));
    paintSignature(node, strokes, current.points);
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    const current = drawing.current;
    if (!current || event.pointerId !== current.id) return;
    drawing.current = null;
    // 두 손가락 확대처럼 브라우저가 가져간 획은 남기지 않는다.
    if (event.type === "pointercancel") {
      paintSignature(event.currentTarget, strokes);
      return;
    }
    onStrokes([...strokes, current.points]);
  }

  return (
    <div className="signature-draw">
      <div className="signature-paper">
        <span className="signature-baseline" aria-hidden />
        {empty && (
          <span className="signature-placeholder" aria-hidden>
            여기에 서명하세요
          </span>
        )}
        <canvas
          ref={canvas}
          role="img"
          aria-label={`${label} 그리기 영역, ${state}`}
          aria-describedby={describedBy}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={finish}
          onPointerCancel={finish}
          onLostPointerCapture={finish}
        />
      </div>
      <div className="signature-tools">
        <button
          type="button"
          className="signature-tool"
          aria-disabled={empty || undefined}
          onClick={() => {
            if (!empty) onStrokes(strokes.slice(0, -1));
          }}
        >
          <Undo2 size={18} strokeWidth={2} aria-hidden />
          되돌리기
        </button>
        <button
          type="button"
          className="signature-tool"
          aria-disabled={empty || undefined}
          onClick={() => {
            if (!empty) onStrokes([]);
          }}
        >
          <Eraser size={18} strokeWidth={2} aria-hidden />
          지우기
        </button>
      </div>
    </div>
  );
}

function NamePanel({
  label,
  name,
  onName,
  describedBy,
  inputRef,
}: {
  label: string;
  name: string;
  onName: (name: string) => void;
  describedBy: string;
  inputRef?: Ref<HTMLInputElement>;
}) {
  const id = useId();
  const typed = name.trim();

  return (
    <div className="signature-name">
      <label htmlFor={id}>{label}</label>
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={name}
        maxLength={20}
        autoComplete="name"
        aria-describedby={describedBy}
        onChange={(event) => onName(event.target.value)}
      />
      <div
        className="signature-paper signature-typed"
        data-empty={typed === "" || undefined}
        aria-hidden
      >
        <span className="signature-script">{typed || "서명 미리보기"}</span>
      </div>
    </div>
  );
}

export function SignaturePad({
  label,
  value,
  onChange,
  mode,
  onModeChange,
  minLength = 1,
  error,
  ref,
}: Props) {
  const id = useId();
  const messageId = `${id}-message`;
  const message =
    mode === "draw"
      ? drawMessage(value.strokes, minLength, error)
      : typeMessage(value.name, error);
  const Icon = icons[message.tone];

  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className="signature-field"
      data-invalid={message.tone === "error" || undefined}
    >
      <span id={`${id}-label`} className="signature-label">
        {label}
      </span>
      <ModeSwitch
        label={`${label} 방법`}
        mode={mode}
        onModeChange={onModeChange}
      />
      {mode === "draw" ? (
        <DrawPad
          label={label}
          strokes={value.strokes}
          onStrokes={(strokes) => onChange({ ...value, strokes })}
          describedBy={messageId}
        />
      ) : (
        <NamePanel
          label={`${label}에 쓸 이름`}
          name={value.name}
          onName={(name) => onChange({ ...value, name })}
          describedBy={messageId}
          inputRef={ref}
        />
      )}
      <p
        id={messageId}
        className="signature-message"
        data-tone={message.tone}
        aria-live="polite"
      >
        {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
        {message.text}
      </p>
    </div>
  );
}
