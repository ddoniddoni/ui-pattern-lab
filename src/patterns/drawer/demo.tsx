"use client";
import { useState } from "react";
import { Drawer } from "./component";
export default function DrawerDemo() {
  const [show, setShow] = useState(true);
  return (
    <section className="demo-surface lab-scene tone-blue">
      <div className="lab-paper">
        <h2>편집 노트</h2>
        <p>회의 노트 목록</p>
        <ul className="lab-list">
          <li>표지 시안 {show && <small>오늘 수정</small>}</li>
          <li>인터뷰 질문 {show && <small>어제 수정</small>}</li>
        </ul>
        <Drawer title="보기 설정">
          <label className="lab-check">
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
            />
            수정 날짜 표시
          </label>
          <p>변경 사항은 목록에 바로 반영됩니다.</p>
        </Drawer>
      </div>
    </section>
  );
}
