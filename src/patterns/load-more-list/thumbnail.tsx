import { ChevronDown, LoaderCircle } from "lucide-react";
import type { CSSProperties } from "react";

// 후기 카드. width는 글 막대의 길이이고 fresh는 불러온 뒤 아래에 붙는 카드다.
const cards = [
  { id: "a", tone: "#cfe5d8", width: 70, fresh: false },
  { id: "b", tone: "#f1dcc0", width: 56, fresh: false },
  { id: "c", tone: "#d6e0f0", width: 64, fresh: false },
  { id: "d", tone: "#e9d5e6", width: 60, fresh: true },
];

export default function LoadMoreListScene() {
  return (
    <div className="mini-more">
      <span className="mini-more-head">
        <b>숙박 후기</b>
        <i>40개</i>
      </span>
      <span className="mini-more-box">
        {cards.map((card) => (
          <span
            key={card.id}
            className="mini-more-card"
            data-fresh={card.fresh || undefined}
            style={
              { "--tone": card.tone, "--w": `${card.width}%` } as CSSProperties
            }
          >
            <i className="mini-more-avatar" />
            <span className="mini-more-lines">
              <b />
              <b />
            </span>
            <i className="mini-more-stars">★★★★★</i>
          </span>
        ))}
        <span className="mini-more-button">
          <span className="mini-more-label">
            <ChevronDown />더 보기
          </span>
          <span className="mini-more-spin">
            <LoaderCircle />
          </span>
        </span>
      </span>
    </div>
  );
}
