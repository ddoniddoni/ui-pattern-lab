import { InvoiceSummary } from "./component";

export default function InvoiceSummaryDemo() {
  return (
    <div className="demo-surface static-preview">
      <div>
        <InvoiceSummary
          title="11월 이용 내역"
          lines={[
            { label: "기본 이용료", amount: 89000 },
            { label: "추가 계정 2개", amount: 24000 },
            { label: "약정 할인", amount: -9000 },
          ]}
        />
      </div>
    </div>
  );
}
