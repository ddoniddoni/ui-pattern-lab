"use client";

import { BellOff, Printer, Send } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { MentionInput, type MentionPerson } from "./component";
import { findMentions, lengthOf, splitMentions } from "./mention";

// 인쇄소 담당자 예제. 멘션해도 실제 알림은 보내지 않는다.
const people: readonly MentionPerson[] = [
  { id: "minseo", name: "김민서", role: "디자인 검수" },
  { id: "haneul", name: "강하늘", role: "인쇄 기장" },
  { id: "seojun", name: "박서준", role: "재단과 제본" },
  { id: "sua", name: "이수아", role: "주문 상담" },
  { id: "doyun", name: "김도윤", role: "출고 담당" },
  { id: "yerin", name: "정예린", role: "색 보정" },
];
const names = new Set(people.map((person) => person.name));
const maxLength = 140;

type Memo = { id: string; author: string; time: string; text: string };

const initialMemos: readonly Memo[] = [
  {
    id: "memo-2",
    author: "이수아",
    time: "오전 10:12",
    text: "고객이 시안 2차로 확정했어요. @김민서 마지막 검수 부탁드려요.",
  },
  {
    id: "memo-1",
    author: "강하늘",
    time: "오전 9:40",
    text: "스노우지 300g 들어왔어요. 오후 판은 @박서준 재단 일정에 맞춰 걸게요.",
  },
];

function noticeOf(text: string) {
  const called = [...new Set(findMentions(text, names).map((m) => m.name))];
  if (!called.length) return "메모를 남겼어요.";
  const list = called.map((name) => `${name}님`).join(", ");
  return `메모를 남겼어요. 예제라서 ${list}께 알림을 보내지 않아요.`;
}

export default function MentionInputDemo() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const [memos, setMemos] = useState<readonly Memo[]>(initialMemos);
  const [status, setStatus] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = value.trim();
    if (!text) {
      setError("메모를 입력해 주세요.");
      input.current?.focus();
      return;
    }
    // 글자 수를 넘으면 입력란 아래 경고를 그대로 두고 입력란으로 돌아간다.
    if (lengthOf(value) > maxLength) {
      input.current?.focus();
      return;
    }
    setMemos((list) => [
      { id: `memo-${list.length + 1}`, author: "나", time: "방금", text },
      ...list,
    ]);
    setValue("");
    setStatus(noticeOf(text));
    input.current?.focus();
  }

  return (
    <section className="demo-surface mention-scene">
      <div className="mention-card">
        <p className="mention-eyebrow">
          <Printer size={15} aria-hidden />
          골목 인쇄소
        </p>
        <h2>작업 메모 남기기</h2>
        <p className="mention-lead">
          주문 2412 명함 500장. @를 치고 이름이나 초성으로 담당자를 불러 보세요.
        </p>
        <form noValidate onSubmit={submit}>
          <MentionInput
            ref={input}
            label="메모"
            value={value}
            onChange={(next) => {
              setValue(next);
              setError(undefined);
              setStatus("");
            }}
            people={people}
            maxLength={maxLength}
            placeholder="예: @김도윤 4시 출고 전에 상자 수 확인 부탁해요"
            hint={`@로 담당자를 불러요. ${maxLength}자까지 쓸 수 있어요.`}
            error={error}
          />
          <button type="submit" className="mention-submit">
            <Send size={16} aria-hidden />
            메모 남기기
          </button>
        </form>
        <p className="mention-status" role="status">
          {status}
        </p>
        <h3 className="mention-memos-title">남긴 메모 {memos.length}개</h3>
        <ul className="mention-memos">
          {memos.map((memo) => (
            <li key={memo.id}>
              <p className="mention-memo-meta">
                <b>{memo.author}</b>
                <span>{memo.time}</span>
              </p>
              <p className="mention-memo-text">
                {splitMentions(memo.text, names).map((part) =>
                  part.mention ? (
                    <strong key={part.start} className="mention-tag">
                      {part.text}
                    </strong>
                  ) : (
                    <span key={part.start}>{part.text}</span>
                  ),
                )}
              </p>
            </li>
          ))}
        </ul>
        <small className="mention-note">
          <BellOff size={14} aria-hidden />
          예제라서 멘션한 담당자에게 실제로 알림을 보내지 않아요.
        </small>
      </div>
    </section>
  );
}
