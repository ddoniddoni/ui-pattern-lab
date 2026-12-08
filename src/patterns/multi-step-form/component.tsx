"use client";

import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import "./multi-step-form.css";

export type StepErrors<T> = Partial<Record<keyof T & string, string>>;

export type StepRenderProps<T> = {
  value: T;
  // 바꾼 칸의 오류 메시지는 바로 지운다. 여러 칸은 한 번에 넘긴다.
  update: (patch: Partial<T>) => void;
  errors: StepErrors<T>;
  // 확인 단계의 고치기에서 부른다. 고친 뒤 다음 대신 확인 단계로 돌아온다.
  edit: (stepId: string) => void;
};

export type FormStep<T> = {
  id: string;
  title: string;
  validate?: (value: T) => StepErrors<T>;
  render: (props: StepRenderProps<T>) => ReactNode;
};

type Props<T> = {
  label: string;
  steps: readonly FormStep<T>[];
  value: T;
  onChange: (next: T) => void;
  onSubmit: (value: T) => void;
  submitLabel?: string;
};

type StepState = "current" | "done" | "open" | "locked";
type Direction = "forward" | "back";
type PendingFocus = { target: "heading" | "error"; names: string[] };

const stateWords: Record<StepState, string> = {
  current: "현재 단계",
  done: "완료",
  open: "입력하던 단계",
  locked: "아직 갈 수 없음",
};

function hasError<T>(errors: StepErrors<T>) {
  return Object.values(errors).some(Boolean);
}

// from부터 to 바로 앞 단계까지 차례로 검증해 처음 막힌 단계를 돌려준다.
function firstFailure<T>(
  steps: readonly FormStep<T>[],
  value: T,
  from: number,
  to: number,
) {
  for (let index = from; index < to; index++) {
    const errors: StepErrors<T> = steps[index].validate?.(value) ?? {};
    if (hasError(errors)) return { index, errors };
  }
  return null;
}

function stepState(
  index: number,
  current: number,
  furthest: number,
): StepState {
  if (index === current) return "current";
  if (index < furthest) return "done";
  if (index === furthest) return "open";
  return "locked";
}

// 문서 순서로 첫 오류 칸을 찾는다.
// 라디오 묶음은 고른 항목이 있으면 그 항목으로 간다.
function firstInvalidField(panel: HTMLElement, names: readonly string[]) {
  const fields = Array.from(panel.querySelectorAll<HTMLElement>("[name]"));
  const field = fields.find((element) =>
    names.includes(element.getAttribute("name") ?? ""),
  );
  if (!(field instanceof HTMLInputElement) || field.type !== "radio") {
    return field;
  }
  const checked = panel.querySelector<HTMLInputElement>(
    `input[name="${CSS.escape(field.name)}"]:checked`,
  );
  return checked ?? field;
}

function StepItem({
  index,
  title,
  state,
  onSelect,
}: {
  index: number;
  title: string;
  state: StepState;
  onSelect: () => void;
}) {
  return (
    <li className="msf-step" data-state={state}>
      <button
        type="button"
        disabled={state === "locked"}
        aria-current={state === "current" ? "step" : undefined}
        aria-label={`${index + 1}단계 ${title}, ${stateWords[state]}`}
        onClick={onSelect}
      >
        <span className="msf-dot" aria-hidden="true">
          {state === "done" ? <Check size={15} strokeWidth={2.6} /> : index + 1}
        </span>
        <span className="msf-step-name">{title}</span>
      </button>
    </li>
  );
}

export function MultiStepForm<T extends object>({
  label,
  steps,
  value,
  onChange,
  onSubmit,
  submitLabel = "제출하기",
}: Props<T>) {
  const form = useRef<HTMLFormElement>(null);
  const [current, setCurrent] = useState(0);
  // 가장 멀리 가 본 단계. 그 단계까지는 단계 목록에서 바로 고를 수 있다.
  const [furthest, setFurthest] = useState(0);
  const [errors, setErrors] = useState<StepErrors<T>>({});
  // 확인 단계의 고치기로 들어왔으면 다음 대신 확인 단계로 돌아간다.
  const [returning, setReturning] = useState(false);
  // 처음 그릴 때는 방향이 없어 넘기는 움직임을 보이지 않는다.
  const [direction, setDirection] = useState<Direction | null>(null);
  // 단계를 옮길 때마다 새 객체를 넣어 같은 단계로 가도 포커스를 다시 옮긴다.
  const [focusRequest, setFocusRequest] = useState<PendingFocus | null>(null);
  const last = steps.length - 1;

  // 단계를 옮긴 뒤 새 단계가 보이고 나면
  // 그 단계의 제목이나 첫 오류 칸으로 포커스를 옮긴다.
  useEffect(() => {
    const request = focusRequest;
    const panel = form.current?.querySelector<HTMLElement>(
      ".msf-panel[data-active='true']",
    );
    if (!request || !panel) return;
    const field =
      request.target === "error"
        ? firstInvalidField(panel, request.names)
        : undefined;
    const heading = panel.querySelector<HTMLElement>(".msf-heading");
    (field ?? heading)?.focus();
  }, [focusRequest]);

  function move(
    index: number,
    target: PendingFocus["target"],
    nextErrors: StepErrors<T> = {},
  ) {
    if (index !== current) setDirection(index > current ? "forward" : "back");
    if (index === last) setReturning(false);
    setCurrent(index);
    setFurthest((previous) => Math.max(previous, index));
    setErrors(nextErrors);
    setFocusRequest({
      target,
      names: Object.keys(nextErrors).filter(
        (name) => nextErrors[name as keyof T & string],
      ),
    });
  }

  // 앞으로 갈 때는 지나가는 단계를 모두 검증한다.
  // 앞 단계의 값(인원)이 뒤 단계의 조건(객실 정원)을 바꿀 수 있다.
  function advance(to: number) {
    const failure = firstFailure(steps, value, current, to);
    if (failure) {
      move(failure.index, "error", failure.errors);
      return;
    }
    move(to, "heading");
  }

  function goTo(index: number) {
    if (index > furthest) return;
    if (index > current) advance(index);
    else move(index, "heading", index === current ? errors : {});
  }

  function edit(stepId: string) {
    const index = steps.findIndex((step) => step.id === stepId);
    if (index < 0 || index === last) return;
    setReturning(true);
    move(index, "heading");
  }

  function update(patch: Partial<T>) {
    onChange({ ...value, ...patch });
    const keys = Object.keys(patch) as (keyof T & string)[];
    setErrors((previous) => {
      if (!keys.some((key) => previous[key])) return previous;
      const next = { ...previous };
      for (const key of keys) delete next[key];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (current < last) {
      advance(returning ? last : current + 1);
      return;
    }
    // 제출 전에는 확인 단계까지 모든 단계를 다시 검증한다.
    const failure = firstFailure(steps, value, 0, steps.length);
    if (failure) {
      move(failure.index, "error", failure.errors);
      return;
    }
    onSubmit(value);
  }

  const primary =
    current === last ? submitLabel : returning ? "확인 단계로" : "다음";

  return (
    <form
      ref={form}
      className="msf"
      aria-label={label}
      noValidate
      onSubmit={handleSubmit}
    >
      <ol className="msf-steps" aria-label={`${label} 단계`}>
        {steps.map((step, index) => (
          <StepItem
            key={step.id}
            index={index}
            title={step.title}
            state={stepState(index, current, furthest)}
            onSelect={() => goTo(index)}
          />
        ))}
      </ol>
      {/* 모든 단계를 한 칸에 겹쳐 두어 영역 높이가 가장 긴 단계에 맞춰진다.
          그래서 단계가 바뀌어도 아래 버튼 줄의 위치가 그대로다. */}
      <div className="msf-panels" data-direction={direction ?? undefined}>
        {steps.map((step, index) => {
          const active = index === current;
          return (
            <fieldset
              key={step.id}
              className="msf-panel"
              data-active={active}
              inert={!active}
            >
              <legend className="msf-legend">
                <h3 className="msf-heading" tabIndex={-1}>
                  <small>
                    {steps.length}단계 중 {index + 1}단계
                  </small>{" "}
                  {step.title}
                </h3>
              </legend>
              {step.render({
                value,
                update,
                errors: active ? errors : {},
                edit,
              })}
            </fieldset>
          );
        })}
      </div>
      <div className="msf-actions">
        {current > 0 && (
          <button
            type="button"
            className="msf-back"
            onClick={() => move(current - 1, "heading")}
          >
            <ChevronLeft size={18} strokeWidth={2.2} aria-hidden />
            이전
          </button>
        )}
        <button type="submit" className="msf-next">
          {primary}
          {current < last && (
            <ChevronRight size={18} strokeWidth={2.2} aria-hidden />
          )}
        </button>
      </div>
    </form>
  );
}
