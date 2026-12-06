import { Check, LayoutGrid, ShoppingBag, Utensils } from "lucide-react";

export default function SnapBottomSheetScene() {
  return (
    <div className="mini-spending">
      <b>이번 달 지출</b>
      <strong>1,284,000원</strong>
      <div className="mini-snap">
        <b>카테고리 선택</b>
        <span>
          <LayoutGrid />
          전체
          <Check />
        </span>
        <span>
          <Utensils />
          식비
        </span>
        <span>
          <ShoppingBag />
          쇼핑
        </span>
      </div>
    </div>
  );
}
