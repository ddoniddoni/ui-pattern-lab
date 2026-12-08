import { Star } from "lucide-react";
import type { CSSProperties } from "react";

// 마지막 별은 반 개만 채워 4.5점을 보여 준다.
const fills = ["100%", "100%", "100%", "100%", "50%"];

export default function StarRatingScene() {
  return (
    <div className="mini-rating">
      <b>숙박 후기</b>
      <span className="mini-rating-stars">
        {fills.map((fill, index) => (
          <i
            key={index}
            style={{ "--i": index, "--full": fill } as CSSProperties}
          >
            <Star className="mini-rating-empty" />
            <span>
              <Star />
            </span>
          </i>
        ))}
      </span>
      <small>
        <strong>4.5</strong>
        다시 오고 싶어요
      </small>
    </div>
  );
}
