import { RankedList } from "./component";

export default function RankedListDemo() {
  return (
    <div className="demo-surface static-preview">
      <RankedList
        title="인기 보고서"
        unit="회"
        items={[
          { name: "주간 매출", value: 2480 },
          { name: "고객 분석", value: 1824 },
          { name: "재고 현황", value: 906 },
          { name: "반품 내역", value: 652 },
        ]}
      />
    </div>
  );
}
