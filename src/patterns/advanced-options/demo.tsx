"use client";

import { CircleCheck, CircleX } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type Ref,
} from "react";
import { AdvancedOptions } from "./component";
import {
  advancedChanges,
  advancedDefaults,
  basicSummary,
  checkBleed,
  coatings,
  defaultOrder,
  defaultsSummary,
  formatWon,
  maxBleed,
  minBleed,
  papers,
  priceLines,
  priceOf,
  quantities,
  thicknesses,
  type CardOrder,
  type Coating,
  type Paper,
} from "./business-card";

type Update = (patch: Partial<CardOrder>) => void;
type Status = { tone: "error" | "done"; text: string };

function QuantityField({
  order,
  update,
}: {
  order: CardOrder;
  update: Update;
}) {
  const id = useId();
  return (
    <div className="adv-field">
      <label htmlFor={id}>수량</label>
      <select
        id={id}
        name="quantity"
        value={order.quantity}
        onChange={(event) => {
          const value = event.target.value;
          const quantity = quantities.find((count) => String(count) === value);
          if (quantity) update({ quantity });
        }}
      >
        {quantities.map((count) => (
          <option key={count} value={count}>
            {count}장
          </option>
        ))}
      </select>
    </div>
  );
}

function PaperGroup({
  value,
  onChange,
}: {
  value: Paper;
  onChange: (paper: Paper) => void;
}) {
  return (
    <fieldset className="adv-group">
      <legend>종이</legend>
      <div className="adv-papers">
        {papers.map((paper) => (
          <label key={paper.value} className="adv-paper">
            <input
              type="radio"
              name="paper"
              value={paper.value}
              checked={value === paper.value}
              aria-label={`${paper.label}, ${paper.note}`}
              onChange={() => onChange(paper.value)}
            />
            <span className="adv-paper-text">
              <b>{paper.label}</b>
              <small>{paper.note}</small>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ThicknessField({
  order,
  update,
}: {
  order: CardOrder;
  update: Update;
}) {
  const id = useId();
  return (
    <div className="adv-field">
      <label htmlFor={id}>용지 두께</label>
      <select
        id={id}
        name="thickness"
        value={order.thickness}
        onChange={(event) => {
          const value = event.target.value;
          const option = thicknesses.find((item) => item.value === value);
          if (option) update({ thickness: option.value });
        }}
      >
        {thicknesses.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function CoatingGroup({
  value,
  onChange,
}: {
  value: Coating;
  onChange: (coating: Coating) => void;
}) {
  return (
    <fieldset className="adv-group">
      <legend>
        코팅 <small>100장당 1,500원</small>
      </legend>
      <div className="adv-chips">
        {coatings.map((coating) => (
          <label key={coating.value} className="adv-chip">
            <input
              type="radio"
              name="coating"
              value={coating.value}
              checked={value === coating.value}
              onChange={() => onChange(coating.value)}
            />
            <span>{coating.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// 입력란 아래에는 메시지 한 줄만 둔다. 오류가 있으면 안내 대신 오류를 보인다.
// 줄 높이를 미리 잡아 두어 오류가 나타나도 아래 칸이 밀리지 않는다.
function BleedField({
  value,
  error,
  onChange,
  onBlur,
  ref,
}: {
  value: string;
  error: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  ref: Ref<HTMLInputElement>;
}) {
  const id = useId();
  return (
    <div className="adv-field" data-invalid={error ? true : undefined}>
      <label htmlFor={id}>재단 여백</label>
      <span className="adv-unit">
        <input
          id={id}
          ref={ref}
          name="bleed"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-message`}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />
        <span aria-hidden>mm</span>
      </span>
      <p
        id={`${id}-message`}
        className="adv-message"
        data-tone={error ? "error" : "hint"}
      >
        {error && <CircleX size={16} strokeWidth={2.2} aria-hidden />}
        {error || `${minBleed}mm부터 ${maxBleed}mm까지, 보통 2mm`}
      </p>
    </div>
  );
}

function PriceBox({ order }: { order: CardOrder }) {
  const lines = priceLines(order);
  return (
    <div className="adv-price">
      <p className="adv-total" aria-live="polite" aria-atomic="true">
        <span>예상 가격</span>
        <strong>{formatWon(priceOf(order))}</strong>
      </p>
      <ul className="adv-lines" aria-label="가격 내역">
        {lines.map((line) => (
          <li key={line.id}>
            <span>{line.label}</span>
            <span>{formatWon(line.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatusLine({ status }: { status: Status | null }) {
  return (
    <p className="adv-status" role="status" data-tone={status?.tone}>
      {status?.tone === "error" && (
        <CircleX size={16} strokeWidth={2.2} aria-hidden />
      )}
      {status?.tone === "done" && (
        <CircleCheck size={16} strokeWidth={2.2} aria-hidden />
      )}
      {status?.text}
    </p>
  );
}

function doneText(order: CardOrder, changes: readonly string[]) {
  const advanced = changes.length ? changes.join(", ") : "고급 설정 기본값";
  return `주문 내용을 확인했어요. ${basicSummary(order)}, ${advanced}, 예상 ${formatWon(priceOf(order))}.`;
}

export default function AdvancedOptionsDemo() {
  const [order, setOrder] = useState<CardOrder>(defaultOrder);
  // 펼침 상태는 데모 상태로만 기억한다.
  const [open, setOpen] = useState(false);
  // 재단 여백 칸을 한 번 떠나거나 제출한 뒤부터 오류를 보인다.
  const [bleedChecked, setBleedChecked] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  // 늘어날 때마다 펼침이 화면에 반영된 뒤 오류 칸으로 포커스를 옮긴다.
  const [focusRequest, setFocusRequest] = useState(0);
  const bleedInput = useRef<HTMLInputElement>(null);
  const titleId = useId();

  const changes = advancedChanges(order);
  const bleedError = checkBleed(order.bleed);
  const shownBleedError = bleedChecked ? bleedError : "";

  useEffect(() => {
    if (focusRequest > 0) bleedInput.current?.focus();
  }, [focusRequest]);

  const update: Update = (patch) => {
    setOrder((previous) => ({ ...previous, ...patch }));
    setStatus(null);
  };

  function reset() {
    setOrder((previous) => ({ ...previous, ...advancedDefaults }));
    setBleedChecked(false);
    setStatus(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBleedChecked(true);
    if (!bleedError) {
      setStatus({ tone: "done", text: doneText(order, changes) });
      return;
    }
    // 고칠 곳이 접힌 영역 안에 있으면 먼저 펼친 뒤 그 칸으로 간다.
    setStatus({
      tone: "error",
      text: open
        ? "고급 설정의 재단 여백을 고쳐 주세요."
        : "고급 설정에 고칠 곳이 있어 펼쳤어요.",
    });
    setOpen(true);
    setFocusRequest((count) => count + 1);
  }

  return (
    <section className="demo-surface adv-scene">
      <form
        className="adv-card"
        aria-labelledby={titleId}
        noValidate
        onSubmit={submit}
      >
        <div className="adv-head">
          <p className="adv-eyebrow">골목 인쇄소</p>
          <h2 id={titleId}>명함 주문 옵션</h2>
          <p className="adv-lead">
            대부분은 기본값 그대로 두면 돼요. 바꿀 것이 있을 때만 고급 설정을
            펼치세요.
          </p>
        </div>
        <QuantityField order={order} update={update} />
        <PaperGroup
          value={order.paper}
          onChange={(paper) => update({ paper })}
        />
        <AdvancedOptions
          label="고급 설정"
          summary={changes.length ? changes.join(", ") : defaultsSummary}
          changedCount={changes.length}
          open={open}
          onOpenChange={setOpen}
          onReset={reset}
          invalid={Boolean(shownBleedError)}
        >
          <ThicknessField order={order} update={update} />
          <CoatingGroup
            value={order.coating}
            onChange={(coating) => update({ coating })}
          />
          <BleedField
            ref={bleedInput}
            value={order.bleed}
            error={shownBleedError}
            onChange={(bleed) => update({ bleed })}
            onBlur={() => setBleedChecked(true)}
          />
          <label className="adv-check">
            <input
              type="checkbox"
              name="rounded"
              checked={order.rounded}
              onChange={(event) => update({ rounded: event.target.checked })}
            />
            <span>
              모서리 둥글게 <small>3,000원 추가</small>
            </span>
          </label>
        </AdvancedOptions>
        <PriceBox order={order} />
        <button type="submit" className="adv-submit">
          주문 내용 확인
        </button>
        <StatusLine status={status} />
        <small className="adv-note">
          예제라서 실제로 주문하거나 결제하지 않아요.
        </small>
      </form>
    </section>
  );
}
