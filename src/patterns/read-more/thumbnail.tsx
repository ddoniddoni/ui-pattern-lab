import { ChevronDown } from "lucide-react";
import type { CSSProperties } from "react";

// 다섯 줄짜리 후기. 처음에는 세 줄과 넷째 줄 윗부분만 보이고,
// 펼치면 나머지 두 줄이 나타난다.
const lines = [
  { id: "first", width: "100%" },
  { id: "second", width: "92%" },
  { id: "third", width: "97%" },
  { id: "fourth", width: "88%" },
  { id: "fifth", width: "56%" },
];

export default function ReadMoreScene() {
  return (
    <div className="mini-readmore">
      <div className="mini-readmore-head">
        <i className="mini-readmore-avatar" />
        <b>김하늘 님</b>
        <small>숲속 별채</small>
      </div>
      <div className="mini-readmore-body">
        {lines.map((line) => (
          <i key={line.id} style={{ "--w": line.width } as CSSProperties} />
        ))}
      </div>
      <span className="mini-readmore-toggle">
        <span className="mini-readmore-labels">
          <span>더 보기</span>
          <span>접기</span>
        </span>
        <ChevronDown />
      </span>
    </div>
  );
}
