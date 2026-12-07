import { RankedList } from "./component";

export default function RankedListThumbnail() {
  return (
    <RankedList
      title="인기 보고서"
      unit="회"
      items={[
        { name: "주간 매출", value: 2480 },
        { name: "고객 분석", value: 1824 },
        { name: "재고 현황", value: 906 },
      ]}
    />
  );
}
