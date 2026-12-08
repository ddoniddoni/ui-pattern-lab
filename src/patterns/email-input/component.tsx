"use client";

import { AlertTriangle, CircleCheck, CircleX } from "lucide-react";
import {
  useId,
  useLayoutEffect,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";
import { usePopupPlacement } from "../use-popup-placement";
import "./email-input.css";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  domains: readonly string[];
  error?: string;
  hint?: string;
  ref?: Ref<HTMLInputElement>;
};

const optionHeight = 44;
const listHeight = 5 * optionHeight;

// 전각 ＠는 일반 @로 바꾸고 앞뒤 공백은 지운다.
function normalize(text: string) {
  return text.replace(/＠/g, "@").trim();
}

function splitEmail(value: string) {
  const at = value.indexOf("@");
  if (at < 1) return null;
  return { local: value.slice(0, at), domain: value.slice(at + 1) };
}

// 글자 하나를 넣거나 빼거나 바꾸거나 이웃한 두 글자를 바꾸는 횟수를 센다.
function editDistance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0,
    ),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

// 도메인이 제안 목록과 한두 글자만 다르면 가장 가까운 도메인을 돌려준다.
export function suggestDomain(value: string, domains: readonly string[]) {
  const parts = splitEmail(value);
  const typed = parts?.domain.toLowerCase() ?? "";
  if (typed.length < 4 || domains.includes(typed)) return undefined;
  let best: { domain: string; distance: number } | undefined;
  for (const domain of domains) {
    const distance = editDistance(typed, domain);
    if (distance <= 2 && (!best || distance < best.distance)) {
      best = { domain, distance };
    }
  }
  return best?.domain;
}

export function EmailInput({
  label,
  value,
  onChange,
  domains,
  error,
  hint,
  ref,
}: Props) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [active, setActive] = useState(-1);
  // 입력란을 떠나거나 Enter를 누른 뒤에만 오타를 알려 입력 중에는 방해하지 않는다.
  const [reviewed, setReviewed] = useState(false);
  const [replaced, setReplaced] = useState<string>();

  const parts = splitEmail(value);
  const typed = parts?.domain.toLowerCase() ?? "";
  const matches =
    parts && !typed.includes("@")
      ? domains.filter((domain) => domain.startsWith(typed) && domain !== typed)
      : [];
  const open = focused && !dismissed && matches.length > 0;
  const typo = reviewed ? suggestDomain(value, domains) : undefined;
  const popup = usePopupPlacement<HTMLDivElement>(open, listHeight);

  useLayoutEffect(() => {
    const panel = popup.current;
    if (!open || !panel) return;
    const option = panel.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!option) {
      panel.scrollTo({ top: 0 });
      return;
    }
    // scrollIntoView는 페이지까지 움직이므로 목록 안에서만 스크롤한다.
    const box = option.getBoundingClientRect();
    const view = panel.getBoundingClientRect();
    if (box.bottom > view.bottom) {
      panel.scrollBy({ top: box.bottom - view.bottom });
    } else if (box.top < view.top) {
      panel.scrollBy({ top: box.top - view.top });
    }
  }, [open, active, popup]);

  function reset() {
    setDismissed(false);
    setActive(-1);
    setReviewed(false);
    setReplaced(undefined);
  }

  function update(text: string) {
    reset();
    const next = normalize(text);
    if (next !== value) onChange(next);
  }

  function choose(domain: string) {
    if (!parts) return;
    reset();
    onChange(`${parts.local}@${domain}`);
  }

  function replace(domain: string) {
    choose(domain);
    setReplaced(domain);
    // 바꾸기 버튼이 사라지므로 포커스를 입력란으로 돌려준다.
    document.getElementById(id)?.focus();
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const picked = open ? matches[active] : undefined;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!matches.length) return;
      event.preventDefault();
      const down = event.key === "ArrowDown";
      const last = matches.length - 1;
      setDismissed(false);
      setActive((index) =>
        down ? (index >= last ? 0 : index + 1) : index <= 0 ? last : index - 1,
      );
    } else if (event.key === "Enter") {
      if (picked) {
        event.preventDefault();
        choose(picked);
      } else {
        setReviewed(true);
      }
    } else if (event.key === "Tab") {
      // 고른 도메인을 넣고 포커스는 원래대로 다음 요소로 넘긴다.
      if (picked) choose(picked);
    } else if (event.key === "Escape" && open) {
      // 목록만 닫고 입력한 값은 그대로 둔다.
      event.preventDefault();
      setDismissed(true);
      setActive(-1);
    }
  }

  const message = typo
    ? {
        tone: "warning",
        text: `${typo}을 입력하시려던 건가요?`,
        Icon: AlertTriangle,
      }
    : error
      ? { tone: "error", text: error, Icon: CircleX }
      : open
        ? {
            tone: "hint",
            text: `도메인 제안 ${matches.length}개. 방향키로 고르고 Enter나 Tab으로 넣어요.`,
            Icon: null,
          }
        : replaced
          ? {
              tone: "success",
              text: `${replaced}으로 바꿨어요.`,
              Icon: CircleCheck,
            }
          : { tone: "hint", text: hint ?? "", Icon: null };
  const Icon = message.Icon;

  return (
    <div className="email-field" data-invalid={error ? true : undefined}>
      <label htmlFor={id}>{label}</label>
      <div className="email-input">
        <input
          ref={ref}
          id={id}
          name="email"
          type="email"
          value={value}
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={
            open && active >= 0 ? `${id}-option-${active}` : undefined
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-message`}
          onChange={(event) => update(event.target.value)}
          onKeyDown={keyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setDismissed(false);
            setActive(-1);
            setReviewed(true);
          }}
        />
        <div
          ref={popup}
          className="email-popup"
          hidden={!open}
          // 목록을 눌러도 입력란의 포커스를 잃지 않게 한다.
          onMouseDown={(event) => event.preventDefault()}
        >
          <ul
            id={`${id}-list`}
            role="listbox"
            aria-label={`${label} 도메인 제안`}
          >
            {matches.map((domain, index) => (
              <li
                key={domain}
                id={`${id}-option-${index}`}
                data-index={index}
                role="option"
                aria-selected={active === index}
                // 두 부분이 flex 항목이라 이름 사이에 공백이 생기지 않도록 전체 주소를 이름으로 준다.
                aria-label={`${parts?.local}@${domain}`}
                onClick={() => choose(domain)}
              >
                <span className="email-option-local">{parts?.local}@</span>
                <b>{domain}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p
        id={`${id}-message`}
        className="email-message"
        data-tone={message.tone}
        aria-live="polite"
      >
        {Icon && <Icon size={16} strokeWidth={2.2} aria-hidden />}
        <span>{message.text}</span>
        {typo && (
          <button
            type="button"
            className="email-replace"
            aria-label={`${typo}으로 바꾸기`}
            onClick={() => replace(typo)}
          >
            바꾸기
          </button>
        )}
      </p>
    </div>
  );
}
