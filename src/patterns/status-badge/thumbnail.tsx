import { StatusBadge } from "./component";

export default function StatusBadgeThumbnail() {
  return (
    <div className="status-examples">
      <StatusBadge tone="success">승인 완료</StatusBadge>
      <StatusBadge tone="review">검토 중</StatusBadge>
      <StatusBadge tone="pending">승인 대기</StatusBadge>
      <StatusBadge tone="error">반려</StatusBadge>
    </div>
  );
}
