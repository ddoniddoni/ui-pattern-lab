"use client";
import { AccordionItem } from "./component";
export default function AccordionDemo() {
  return (
    <section className="demo-surface lab-scene lab-expandable tone-lilac">
      <div className="lab-paper">
        <h2>기록 워크숍 안내</h2>
        <AccordionItem title="방문 전 준비물">
          <p>노트와 필기구를 가져오세요. 실습 자료는 현장에서 제공합니다.</p>
        </AccordionItem>
        <AccordionItem title="오시는 길">
          <p>
            시민 도서관 2층 기록실입니다. 동쪽 출입구의 엘리베이터를 이용하세요.
          </p>
        </AccordionItem>
      </div>
    </section>
  );
}
