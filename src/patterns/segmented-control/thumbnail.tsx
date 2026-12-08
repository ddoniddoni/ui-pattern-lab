import { BookOpen, File, Files } from "lucide-react";

export default function SegmentedControlScene() {
  return (
    <div className="mini-segment">
      <b>인쇄 방식</b>
      <span className="mini-segment-track">
        <i className="mini-segment-thumb" />
        <span>
          <File />
          단면
        </span>
        <span>
          <Files />
          양면
        </span>
        <span>
          <BookOpen />
          소책자
        </span>
      </span>
      <small className="mini-segment-price">
        <i>예상 54,000원</i>
        <i>예상 45,000원</i>
        <i>예상 51,000원</i>
      </small>
    </div>
  );
}
