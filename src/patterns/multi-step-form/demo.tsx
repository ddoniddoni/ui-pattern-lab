"use client";

import { CircleCheck, CircleX, Pencil, RotateCcw } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import {
  MultiStepForm,
  type FormStep,
  type StepRenderProps,
} from "./component";
import {
  breakfastPrice,
  checkDates,
  checkGuest,
  checkOutText,
  checkRoom,
  datesSummary,
  emptyBooking,
  firstDate,
  formatWon,
  guestsOf,
  guestSummary,
  lastDate,
  maxRequest,
  priceOf,
  roomLabel,
  rooms,
  roomSummary,
  type Booking,
} from "./stay-booking";

type StepProps = StepRenderProps<Booking>;

type Control = {
  id: string;
  "aria-describedby": string;
  "aria-invalid": true | undefined;
};

const nightOptions = [1, 2, 3];
const adultOptions = [1, 2, 3, 4, 5, 6];
const childOptions = [0, 1, 2, 3, 4];

// 입력란 아래에는 메시지 한 줄만 둔다. 오류가 있으면 안내 대신 오류를 보인다.
function Message({
  id,
  error,
  hint,
}: {
  id: string;
  error?: string;
  hint?: string;
}) {
  return (
    <p
      id={id}
      className="msf-message"
      data-tone={error ? "error" : "hint"}
      aria-live="polite"
    >
      {error && <CircleX size={16} strokeWidth={2.2} aria-hidden />}
      {error ?? hint}
    </p>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: (control: Control) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="msf-field" data-invalid={error ? true : undefined}>
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        "aria-describedby": `${id}-message`,
        "aria-invalid": error ? true : undefined,
      })}
      <Message id={`${id}-message`} error={error} hint={hint} />
    </div>
  );
}

function GuestSelect({
  label,
  name,
  value,
  options,
  messageId,
  invalid,
  onChange,
}: {
  label: string;
  name: "adults" | "children";
  value: number;
  options: readonly number[];
  messageId: string;
  invalid?: boolean;
  onChange: (count: number) => void;
}) {
  const id = useId();
  return (
    <div className="msf-select">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        name={name}
        value={value}
        aria-describedby={messageId}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {options.map((count) => (
          <option key={count} value={count}>
            {count}명
          </option>
        ))}
      </select>
    </div>
  );
}

// 어른과 어린이는 한 묶음이라 메시지 줄도 하나를 함께 쓴다.
// 인원이 너무 많다는 오류는 어린이 칸에 붙인다.
function GuestsGroup({ value, update, errors }: StepProps) {
  const id = useId();
  const error = errors.children;
  return (
    <fieldset className="msf-group" data-invalid={error ? true : undefined}>
      <legend>인원</legend>
      <div className="msf-pair">
        <GuestSelect
          label="어른"
          name="adults"
          value={value.adults}
          options={adultOptions}
          messageId={`${id}-message`}
          onChange={(adults) => update({ adults })}
        />
        <GuestSelect
          label="어린이"
          name="children"
          value={value.children}
          options={childOptions}
          messageId={`${id}-message`}
          invalid={Boolean(error)}
          onChange={(count) => update({ children: count })}
        />
      </div>
      <Message
        id={`${id}-message`}
        error={error}
        hint="어린이는 13세 미만이에요."
      />
    </fieldset>
  );
}

function DatesStep(props: StepProps) {
  const { value, update, errors } = props;
  return (
    <div className="msf-fields">
      <Field label="체크인 날짜" error={errors.checkIn}>
        {(control) => (
          <input
            {...control}
            name="checkIn"
            type="date"
            min={firstDate}
            max={lastDate}
            value={value.checkIn}
            onChange={(event) => update({ checkIn: event.target.value })}
          />
        )}
      </Field>
      <Field label="숙박 일수" hint={checkOutText(value)}>
        {(control) => (
          <select
            {...control}
            name="nights"
            value={value.nights}
            onChange={(event) => update({ nights: Number(event.target.value) })}
          >
            {nightOptions.map((count) => (
              <option key={count} value={count}>
                {count}박
              </option>
            ))}
          </select>
        )}
      </Field>
      <GuestsGroup {...props} />
    </div>
  );
}

function RoomStep({ value, update, errors }: StepProps) {
  const id = useId();
  const error = errors.room;
  const guests = guestsOf(value);
  return (
    <div className="msf-fields">
      <fieldset className="msf-group" data-invalid={error ? true : undefined}>
        <legend>객실 종류</legend>
        <div className="msf-rooms">
          {rooms.map((room) => (
            <label key={room.id} className="msf-room">
              <input
                type="radio"
                name="room"
                value={room.id}
                checked={value.room === room.id}
                onChange={() => update({ room: room.id })}
                aria-label={roomLabel(room)}
                aria-describedby={`${id}-message`}
              />
              <span className="msf-room-text">
                <b>{room.name}</b>
                <small>
                  {room.note}, 최대 {room.capacity}명
                </small>
              </span>
              <span className="msf-room-price">{formatWon(room.price)}</span>
            </label>
          ))}
        </div>
        <Message
          id={`${id}-message`}
          error={error}
          hint={`${guests}명이 묵을 객실을 골라 주세요.`}
        />
      </fieldset>
      <label className="msf-check">
        <input
          type="checkbox"
          name="breakfast"
          checked={value.breakfast}
          onChange={(event) => update({ breakfast: event.target.checked })}
        />
        <span>
          조식 추가 <small>1인 1박 {formatWon(breakfastPrice)}</small>
        </span>
      </label>
    </div>
  );
}

function GuestStep({ value, update, errors }: StepProps) {
  return (
    <div className="msf-fields">
      <Field label="예약자 이름" error={errors.name}>
        {(control) => (
          <input
            {...control}
            name="name"
            type="text"
            autoComplete="name"
            value={value.name}
            onChange={(event) => update({ name: event.target.value })}
          />
        )}
      </Field>
      <Field
        label="휴대폰 번호"
        error={errors.phone}
        hint="예약 확인 문자를 받을 번호예요."
      >
        {(control) => (
          <input
            {...control}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="010-0000-0000"
            value={value.phone}
            onChange={(event) => update({ phone: event.target.value })}
          />
        )}
      </Field>
      <Field
        label="요청 사항 (선택)"
        hint={`${maxRequest}자까지 적을 수 있어요.`}
      >
        {(control) => (
          <input
            {...control}
            name="request"
            type="text"
            maxLength={maxRequest}
            value={value.request}
            onChange={(event) => update({ request: event.target.value })}
          />
        )}
      </Field>
    </div>
  );
}

function ReviewStep({ value, edit }: StepProps) {
  const items = [
    { id: "dates", title: "날짜와 인원", text: datesSummary(value) },
    { id: "room", title: "객실", text: roomSummary(value) },
    { id: "guest", title: "예약자 정보", text: guestSummary(value) },
  ];
  return (
    <div className="msf-fields">
      <dl className="msf-review">
        {items.map((item) => (
          <div key={item.id} className="msf-review-item">
            <dt>{item.title}</dt>
            <dd>{item.text}</dd>
            <dd className="msf-review-edit">
              <button
                type="button"
                aria-label={`${item.title} 고치기`}
                onClick={() => edit(item.id)}
              >
                <Pencil size={14} strokeWidth={2.2} aria-hidden />
                고치기
              </button>
            </dd>
          </div>
        ))}
      </dl>
      <p className="msf-total">
        <span>합계</span>
        <b>{formatWon(priceOf(value))}</b>
      </p>
    </div>
  );
}

const steps: readonly FormStep<Booking>[] = [
  {
    id: "dates",
    title: "날짜와 인원",
    validate: checkDates,
    render: (props) => <DatesStep {...props} />,
  },
  {
    id: "room",
    title: "객실",
    validate: checkRoom,
    render: (props) => <RoomStep {...props} />,
  },
  {
    id: "guest",
    title: "예약자 정보",
    validate: checkGuest,
    render: (props) => <GuestStep {...props} />,
  },
  {
    id: "review",
    title: "확인",
    render: (props) => <ReviewStep {...props} />,
  },
];

function Done({
  booking,
  onRestart,
  ref,
}: {
  booking: Booking;
  onRestart: () => void;
  ref: Ref<HTMLDivElement>;
}) {
  return (
    <div className="msf-done" ref={ref} tabIndex={-1} role="status">
      <CircleCheck size={28} strokeWidth={2} aria-hidden />
      <p>
        <strong>{booking.name.trim()}</strong>님, 예약 신청을 받았어요.
      </p>
      <dl className="msf-done-list">
        <div>
          <dt>날짜와 인원</dt>
          <dd>{datesSummary(booking)}</dd>
        </div>
        <div>
          <dt>객실</dt>
          <dd>{roomSummary(booking)}</dd>
        </div>
        <div>
          <dt>합계</dt>
          <dd>{formatWon(priceOf(booking))}</dd>
        </div>
      </dl>
      <small>예제라서 실제로 결제하거나 메일을 보내지 않아요.</small>
      <button type="button" onClick={onRestart}>
        <RotateCcw size={15} aria-hidden />
        처음부터 다시
      </button>
    </div>
  );
}

export default function MultiStepFormDemo() {
  const [booking, setBooking] = useState(emptyBooking);
  const [done, setDone] = useState<Booking | null>(null);
  // 다시 시작할 때 폼의 단계 상태를 처음으로 되돌리는 열쇠
  const [round, setRound] = useState(0);
  const doneRef = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const restarted = useRef(false);

  useEffect(() => {
    if (done) {
      doneRef.current?.focus();
      return;
    }
    if (restarted.current) {
      restarted.current = false;
      title.current?.focus();
    }
  }, [done]);

  function restart() {
    restarted.current = true;
    setBooking(emptyBooking);
    setDone(null);
    setRound((count) => count + 1);
  }

  return (
    <section className="demo-surface msf-scene">
      <div className="msf-card">
        <p className="msf-eyebrow">물안개 산장</p>
        <h2 ref={title} tabIndex={-1}>
          예약 신청
        </h2>
        {done ? (
          <Done booking={done} onRestart={restart} ref={doneRef} />
        ) : (
          <>
            <p className="msf-lead">
              네 단계로 나눠 받아요. 이전 단계로 돌아가도 적은 내용은 그대로
              남아요.
            </p>
            <MultiStepForm
              key={round}
              label="산장 예약 신청"
              steps={steps}
              value={booking}
              onChange={setBooking}
              onSubmit={setDone}
              submitLabel="예약 신청하기"
            />
            <small className="msf-note">
              예제라서 실제로 결제하거나 메일을 보내지 않아요.
            </small>
          </>
        )}
      </div>
    </section>
  );
}
