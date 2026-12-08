"use client";

import { CircleCheck, PencilLine, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { TagInput } from "./component";

// 예제 후기에 처음부터 붙어 있는 키워드와 추천 키워드. 실제로 저장하지 않는다.
const initialTags = ["계곡 소리"];
const suggestions = [
  "조용함",
  "별 보기",
  "장작",
  "따뜻한 온돌",
  "아침 식사",
  "반려견 동반",
];
const maxTags = 8;
const maxLength = 12;

export default function TagInputDemo() {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [error, setError] = useState<string>();
  const [posted, setPosted] = useState<string[] | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (posted) done.current?.focus();
  }, [posted]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (tags.length === 0) {
      setError("키워드를 하나 이상 넣어 주세요.");
      input.current?.focus();
      return;
    }
    setPosted(tags);
  }

  function edit(next: string[]) {
    setTags(next);
    setError(undefined);
    setPosted(null);
    requestAnimationFrame(() => input.current?.focus());
  }

  return (
    <section className="demo-surface tag-scene">
      <div className="tag-card">
        <p className="tag-eyebrow">물안개 산장 후기</p>
        <h2>후기 키워드</h2>
        {posted ? (
          <div className="tag-done" ref={done} tabIndex={-1} role="status">
            <CircleCheck size={28} strokeWidth={2} aria-hidden />
            <p>키워드 {posted.length}개를 후기에 붙였어요.</p>
            <ul aria-label="붙인 키워드">
              {posted.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <small>예제라서 후기를 실제로 올리지 않아요.</small>
            <div className="tag-done-actions">
              <button type="button" onClick={() => edit(posted)}>
                <PencilLine size={15} aria-hidden />
                키워드 고치기
              </button>
              <button type="button" onClick={() => edit(initialTags)}>
                <RotateCcw size={15} aria-hidden />
                처음부터 다시
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="tag-lead">
              다른 손님이 후기를 찾을 때 쓰는 키워드예요. 머문 시간을 떠올리게
              하는 말을 붙여 주세요.
            </p>
            <figure className="tag-review">
              <figcaption>숲속 별채, 2박</figcaption>
              <blockquote>
                밤새 계곡 소리만 들렸어요. 마당에서 장작을 피우고 늦게까지 별을
                봤어요.
              </blockquote>
            </figure>
            <form noValidate onSubmit={submit}>
              <TagInput
                ref={input}
                label="후기 키워드"
                tags={tags}
                onChange={(next) => {
                  setTags(next);
                  setError(undefined);
                }}
                max={maxTags}
                maxLength={maxLength}
                suggestions={suggestions}
                placeholder="예: 조용함"
                hint="Enter나 쉼표로 나눠 주세요. 쉼표로 이어 붙여넣어도 돼요."
                error={error}
              />
              <button type="submit" className="tag-submit">
                후기에 붙이기
              </button>
            </form>
            <small className="tag-note">
              예제라서 후기를 실제로 올리지 않아요.
            </small>
          </>
        )}
      </div>
    </section>
  );
}
